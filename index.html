<!doctype html>
<html lang="th"><head>
  <meta charset="UTF-8">
  <meta property="og:type" content="website">
  <meta property="og:title" content="ระบบตรวจสอบการส่งงาน วิชาสังคมศึกษาและประวัติศาสตร์">
  <meta property="og:description" content="สำหรับนักเรียนใช้ตรวจสอบสถานะการส่งงานของตนเอง">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <title>ระบบตรวจสอบการส่งงาน วิชาสังคมศึกษาและประวัติศาสตร์</title>
  <link rel="preconnect" href="https://script.google.com">
<link rel="stylesheet" href="style.css?v=86">
  <script src="https://cdn.jsdelivr.net/npm/lucide@0.577.0/dist/umd/lucide.min.js" type="text/javascript" defer></script>
  <link rel="stylesheet" href="theme.css?v=1">
  <link rel="stylesheet" href="tailwind.css?v=1">
 <style>
  #teacher-work-tools .wt-due{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;width:100%}
  .teacher-tool-button.dl-btn{min-height:2.7rem;border:1.5px solid #c4b5fd;border-radius:.8rem;background:#fff;color:#6d28d9;font-weight:600;font-size:.9rem;padding:.4rem 1rem;margin:0 .5rem .6rem 0}
  #teacher-work-tools .wt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.5rem;width:100%}
  #teacher-work-tools .wt-grid button{width:100%;min-height:2.5rem}
  .teacher-filter-bar #teacher-tap-open{min-height:2.4rem;background:#7c3aed;border-color:#7c3aed;color:#fff;font-weight:700}
  .teacher-filter-bar #teacher-tap-open.hidden{display:none}
  #teacher-dashboard[data-page="room"] #teacher-viewlog-card{display:none!important}
  #teacher-room-detail{scroll-margin-top:100px}
  .pick-cols{display:flex;flex-wrap:wrap;gap:.4rem;margin:.3rem 0 .6rem}
  .pick-cols label{display:inline-flex;align-items:center;gap:.35rem;border:1px solid #d8d0f5;border-radius:.5rem;padding:.25rem .6rem;background:#fff;font-size:.9rem;margin:0}
  #teacher-works-vis{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.75rem}
  /* เอากล่อง "ต้องทำวันนี้" ออก */
  #su-today{display:none!important}
  /* ให้ปุ่มติดต่อครูเลื่อนขึ้น-ลงนุ่มนวล */
  #contact-teacher{transition:bottom .25s ease}
</style>
</head>
 <body data-template-id="__page-root" class="min-h-screen w-full" style="background: linear-gradient(rgb(220, 213, 255), rgb(251, 246, 255), rgb(255, 254, 231));">
  <main class="relative max-w-2xl mx-auto px-4 pt-24 pb-6">
   <nav data-template-id="top-navigation" class="canva-menu fixed left-1/2 top-0 z-50 mb-5 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-2 rounded-2xl bg-white/95 p-2 shadow-md backdrop-blur" aria-label="เมนูหลัก" style="background: rgb(255, 255, 255);">
    <button data-template-id="back-button" id="back-button" type="button" class="canva-button inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-400" aria-label="กลับ" style="color: rgb(124, 58, 237); font-weight: 500; font-size: 14px;"><i data-lucide="arrow-left" style="width:18px;height:18px;"></i><span data-template-id="back-button-label" class="canva-text" style="color: rgb(124, 58, 237); font-weight: 500; font-size: 14px;">กลับ</span></button>
    <div class="flex items-center gap-2">
     <button data-template-id="home-button" id="home-button" type="button" class="canva-button rounded-xl px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-400" aria-label="หน้าหลัก" style="color: rgb(124, 58, 237); font-weight: 500; font-size: 14px;">หน้าหลัก</button> <button data-template-id="menu-button" id="menu-button" type="button" class="canva-button rounded-xl bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400" aria-label="เปิดเมนู" style="background: rgb(124, 58, 237); color: rgb(255, 255, 255); font-weight: 500; font-size: 14px;">เมนู</button>
    </div>
    <div id="main-menu" class="absolute right-2 top-14 hidden w-64 rounded-xl border border-purple-100 bg-white p-2 shadow-xl" role="menu">
     <button data-template-id="self-check-menu-item" id="self-check-menu-item" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" role="menuitem" style="color: rgb(55, 65, 81); font-size: 14px;">ตรวจสอบงานตัวเอง</button> <button data-template-id="stats-menu-item" id="stats-menu-item" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" role="menuitem" style="color: rgb(55, 65, 81); font-size: 14px;">ภาพรวมข้อมูล</button> <button id="stats-all-rooms" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" role="menuitem">สถิติการส่งงานรายห้อง</button>
     <div id="stats-submenu" class="hidden ml-4 border-l-2 border-purple-100 pl-2" role="group" aria-label="ตัวเลือกสถิติรายห้อง"></div>
     <div id="result-menu-items" class="hidden my-1 border-t border-purple-100 pt-1 ml-4 border-l-2 border-purple-100 pl-2">
      <button data-template-id="student-info-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="info-card" role="menuitem">ข้อมูลนักเรียน</button>
      <button data-template-id="announcement-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="announcements-section" role="menuitem">ประกาศสำคัญ</button>
      <button id="online-exam-menu-item" type="button" class="hidden block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="online-exam-section" role="menuitem">ข้อสอบออนไลน์ <span id="online-exam-menu-badge" class="menu-badge hidden"></span></button>
      <button data-template-id="assignment-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="assignment-section" data-filter="all" role="menuitem">งานทั้งหมด</button>
      <button data-template-id="pending-work-menu-item" id="pending-work-menu-item" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="assignment-section" data-filter="pending" role="menuitem">งานยังไม่ส่ง <span id="menu-pending-badge" class="menu-badge hidden"></span></button>
      <button id="done-work-menu-item" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="assignment-section" data-filter="done" role="menuitem">งานที่ส่งแล้ว</button>
      <button id="materials-menu-item" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="materials-section" role="menuitem">เอกสารประกอบการเรียน</button>
      <button data-template-id="summary-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="summary-section" role="menuitem">สรุปการส่งงาน</button>
      <button data-template-id="exam-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="exam-section" role="menuitem">คะแนนสอบ</button>
      <button data-template-id="grade-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50" data-section="grade-section" role="menuitem">เกรดของนักเรียน</button>
      <button data-template-id="show-all-button" type="button" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 font-medium" data-section="all" role="menuitem">แสดงทั้งหมด</button>
     </div>
    </div>
   </nav>
    
<!-- พื้นที่รองรับ JavaScript ระบบรายชื่อเดิม -->
<div class="hidden">
  <table>
    <tbody id="teacher-student-list"></tbody>
  </table>
  <p id="teacher-student-empty"></p>
</div>

   <!-- Header -->
   <div class="text-center mb-6 fade-in">
    <h1 data-template-id="main-title" class="canva-text font-semibold" style="color: rgb(55, 65, 81); font-weight: 600; font-style: normal;">ระบบตรวจสอบการส่งงาน<br>วิชาสังคมศึกษา<br>และประวัติศาสตร์</h1>
    <p data-template-id="subtitle" class="canva-text mt-2" style="color: rgb(100, 116, 139); font-weight: 300; font-style: normal; font-size: 14px;">สำหรับนักเรียนใช้ตรวจสอบสถานะการส่งงานของตนเอง</p>
   </div>
   <!-- Search Form -->
   <div data-template-id="search-card" class="canva-card rounded-2xl shadow-md p-5 mb-5" style="background: rgb(255, 255, 255);">
    <form id="search-form" class="space-y-3.5">
     <div>
      <label data-template-id="subject-label" class="canva-text block mb-1" for="subject-select" style="color: rgb(124, 58, 237); font-weight: 500; font-style: normal; font-size: 15px;">เลือกวิชา</label> <select id="subject-select" class="w-full border border-purple-200 rounded-lg px-3.5 py-2.5 text-[15px] focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none bg-white"> <option value="history" selected="">ประวัติศาสตร์</option> <option value="social">สังคมศึกษา</option> </select>
     </div>
     <div>
      <label data-template-id="room-label" class="canva-text block mb-1" for="room-select" style="color: rgb(124, 58, 237); font-weight: 500; font-style: normal; font-size: 15px;">เลือกห้องเรียน</label> <select id="room-select" class="w-full border border-blue-200 rounded-lg px-3.5 py-2.5 text-[15px] focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none bg-white"> <option value="6" selected="">ม.2/6</option><option value="7">ม.2/7</option><option value="12">ม.2/12</option> </select>
     </div>
     <div>
      <label data-template-id="id-label" class="canva-text block mb-1" for="student-id" style="color: rgb(124, 58, 237); font-weight: 500; font-style: normal; font-size: 15px;">รหัสนักเรียน</label> <input id="student-id" type="text" data-template-id="id-input" class="canva-input w-full border border-blue-200 rounded-lg px-3.5 py-2.5 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none" placeholder="กรอกรหัสนักเรียน" style="color: rgb(17, 24, 39); font-weight: 400; font-style: normal; font-size: 15px;">
     </div>
     <button data-template-id="search-btn" type="submit" class="canva-button w-full py-3 rounded-lg font-medium text-white transition hover:opacity-90" style="background: rgb(124, 58, 237); color: rgb(255, 255, 255); font-weight: 500; font-style: normal; font-size: 16px;">ค้นหา</button>
    </form>
   </div>
   <!-- Loading -->
   <div id="loading" class="hidden text-center py-8">
     <div class="su-skel" aria-hidden="true"><div class="su-skel-card" style="height:92px"></div><div class="su-skel-card" style="height:150px"></div><div class="su-skel-card" style="height:110px"></div></div>
     <p class="text-gray-500 mt-2">กำลังค้นหา...</p>
     <div id="su-slow" style="display:none"><p>เชื่อมต่อช้ากว่าปกติ รอสักครู่ หรือลองอีกครั้ง</p><button type="button" id="su-retry">ลองอีกครั้ง</button></div>
    </div>
   <!-- Error -->
   <div id="error-state" class="hidden fade-in text-center py-12">
    <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
     <i data-lucide="alert-circle" style="width:32px;height:32px;color:#dc2626;"></i>
    </div>
    <p data-template-id="error-msg" class="canva-text text-lg font-medium" style="color: rgb(55, 65, 81); font-weight: 500; font-style: normal; font-size: 16px;">ไม่พบข้อมูลนักเรียน</p>
   </div>
   <!-- Pending work popup -->
   <div id="pending-work-modal" class="hidden fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="pending-work-title">
    <div class="w-full max-w-md rounded-2xl bg-white shadow-2xl fade-in">
     <div class="flex items-center justify-between border-b border-purple-100 px-5 py-4">
      <div>
       <h2 data-template-id="pending-work-title" class="canva-text text-lg font-semibold text-gray-800" style="color: rgb(55, 65, 81); font-weight: 600; font-size: 18px;">งานยังไม่ส่ง</h2>
       <p data-template-id="pending-work-instruction" class="canva-text mt-1 text-sm text-gray-600" style="color: rgb(75, 85, 99); font-size: 14px;">โปรดติดต่อส่งงาน ดังนี้</p>
      </div>
      <button data-template-id="pending-work-close" id="pending-work-close" type="button" class="canva-button inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-purple-50 hover:text-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400" aria-label="ปิดหน้าต่าง" style="color: rgb(75, 85, 99); font-weight: 600; font-size: 14px;"><i data-lucide="x" style="width:22px;height:22px;"></i></button>
     </div>
     <div id="pending-work-list" class="max-h-[60vh] overflow-y-auto px-5 py-4"></div>
     <p id="pending-work-total" aria-live="polite"></p>
    </div>
   </div>
   <!-- Added: student-specific popup; content is populated only from the matched student response. -->
   <div id="studentPopup-overlay" class="studentPopup-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="studentPopup-title">
    <div class="studentPopup-card">
     <div class="studentPopup-accent"></div>
     <div class="studentPopup-body">
      <div class="flex items-center gap-3">
       <div class="studentPopup-icon" aria-hidden="true">
        <i data-lucide="megaphone" style="width:22px;height:22px;"></i>
       </div>
       <h2 data-template-id="studentPopup-title" id="studentPopup-title" class="canva-text text-lg font-semibold text-gray-800" style="color: rgb(31, 41, 55); font-weight: 600; font-size: 18px;"></h2>
      </div>
      <div data-template-id="studentPopup-value" id="studentPopup-value" class="canva-text studentPopup-value" style="color: rgb(124, 45, 18); font-weight: 600; font-size: 20px;"></div>
      <button data-template-id="studentPopup-ack" id="studentPopup-ack" type="button" class="canva-button studentPopup-ack" style="background: rgb(124, 58, 237); color: rgb(255, 255, 255); font-weight: 500; font-size: 16px;">รับทราบ</button>
     </div>
    </div>
   </div>
   <!-- Results -->
   <div id="results" class="hidden space-y-6">
    <p class="su-grp" data-g="1" aria-hidden="true">ข้อมูลของฉัน</p>
    <p class="su-grp" data-g="2" aria-hidden="true">งานและเอกสาร</p>
    <p class="su-grp" data-g="3" aria-hidden="true">ผลการเรียน</p>
    <div data-template-id="info-card" class="canva-card rounded-2xl shadow-md p-6 fade-in" style="background: rgb(255, 255, 255);">
     <div class="flex items-center gap-3 mb-3">
      <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
       <i data-lucide="user" style="width:20px;height:20px;color:#7c3aed;"></i>
      </div>
      <div>
       <p id="student-name" class="font-medium text-gray-800"></p>
       <p id="student-nickname" class="text-sm text-gray-500"></p>
      </div>
     </div>
     <div class="flex flex-wrap gap-3 text-sm text-gray-600">
      <span id="student-room" class="bg-purple-50 text-purple-700 px-3 py-1 rounded-full"></span> <span id="student-code" class="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full"></span> <span id="student-number" class="bg-purple-50 text-purple-700 px-3 py-1 rounded-full"></span>
     </div>
    </div>
    <!-- Announcements Section -->
    <div id="announcements-section" class="hidden">
     <h2 class="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="bell" style="width:20px;height:20px;color:#7c3aed;"></i>ประกาศสำคัญ</h2>
     <div data-template-id="announcements-card" class="canva-card rounded-2xl shadow-md p-6 fade-in" style="background: rgb(255, 255, 255);">
      <div id="announcements-content"></div>
     </div>
    </div>
    <!-- Online Exam Section -->
    <div id="online-exam-section" class="hidden">
     <h2 class="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="file-pen-line" style="width:20px;height:20px;color:#7c3aed;"></i>ข้อสอบออนไลน์</h2>
     <div id="online-exam-list" class="canva-card rounded-2xl shadow-md p-4 fade-in" style="background: rgb(255, 255, 255);"></div>
    </div>
    <!-- Materials Section -->
    <div id="materials-section" class="hidden">
     <h2 class="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="folder-open" style="width:20px;height:20px;color:#7c3aed;"></i>เอกสารประกอบการเรียน</h2>
     <div id="materials-list" class="canva-card rounded-2xl shadow-md p-4 fade-in" style="background: rgb(255, 255, 255);"></div>
    </div>
    <!-- Assignment Section -->
    <div id="assignment-section" class="hidden">
     <h2 class="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="check-circle-2" style="width:20px;height:20px;color:#7c3aed;"></i>งาน</h2>
     <div id="assignment-filter" class="assignment-filter">
      <div class="assignment-filter-tabs" role="group" aria-label="กรองงาน">
       <button type="button" data-mode="all" class="is-active">ทั้งหมด</button>
       <button type="button" data-mode="pending">ยังไม่ส่ง</button>
       <button type="button" data-mode="done">ส่งแล้ว</button>
      </div>
      <input type="search" id="assignment-search" placeholder="ค้นหาชื่องาน" aria-label="ค้นหางาน" autocomplete="off">
     </div>
     <div id="assignment-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6"></div>
     <p id="pending-count" class="hidden" aria-live="polite"></p>
     <div id="due-calendar" class="due-calendar hidden">
      <h3 class="due-calendar-title">กำหนดส่งงานและวันที่เช็คงาน</h3>
      <div id="due-calendar-list"></div>
     </div>
    </div>
    <!-- Summary Card -->
    <div id="summary-section" class="hidden">
     <div data-template-id="summary-card" class="canva-card rounded-2xl shadow-md p-6 fade-in" style="background: rgb(255, 255, 255);">
      <div class="flex justify-between mb-3 text-sm">
       <span class="text-purple-600 font-medium">ส่งแล้ว <strong id="done-count">0</strong> งาน</span> <span class="text-red-500 font-medium">ยังไม่ส่ง <strong id="undone-count">0</strong> งาน</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
       <div id="progress-bar" class="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full transition-all duration-700" style="width:0%"></div>
      </div>
      <p id="progress-text" class="text-center text-sm text-gray-600 mt-2"></p>
      <div id="summary-cards" class="summary-cards"></div>
      <div id="progress-extra" class="progress-extra"></div>
     </div>
    </div>
    <!-- Exam Section -->
    <div id="exam-section" class="hidden">
     <h2 class="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2"><i data-lucide="clipboard-list" style="width:20px;height:20px;color:#7c3aed;"></i>คะแนนสอบ</h2>
     <div data-template-id="exam-card" class="canva-card rounded-2xl shadow-md p-6 fade-in" style="background: rgb(255, 255, 255);">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="exam-grid"></div>
     </div>
    </div>
    <!-- Grade Section -->
    <div id="grade-section" class="hidden">
     <h2 data-template-id="grade-heading" class="canva-text text-base font-semibold text-gray-800 mb-4 flex items-center gap-2" style="color: rgb(17, 24, 39); font-weight: 600;"><i data-lucide="award" style="width:20px;height:20px;color:#d97706;"></i><span>เกรดของนักเรียน</span></h2>
     <div data-template-id="grade-card" class="canva-card rounded-2xl shadow-md p-6 fade-in border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-yellow-100 text-center" style="background: rgb(255, 251, 235); color: rgb(146, 64, 14);">
      <div id="grade-content" class="flex flex-col items-center justify-center gap-3 text-center"></div>
     </div>
    </div>
   </div>
   <!-- Usage Statistics -->
   <section class="website-stats" aria-labelledby="stats-title">
    <div id="stats-title-toggle" class="stats-toggle pointer-events-none" role="heading" aria-level="2">
     <span id="stats-title">ภาพรวมข้อมูล</span>
    </div>
    <div id="stats-overview" class="stats-details">
     <div class="stats-subtitle">ภาพรวมข้อมูลการใช้งานเว็บไซต์</div>
     <div class="stats-grid" aria-label="สไลด์สถิติ" aria-live="polite">
      <div class="stats-slide is-active">
       <div class="stats-card views-card">
        <div class="stats-number" id="totalViews">--</div>
        <div class="stats-label">สถิติการเข้าดูเว็บไซต์</div>
       </div>
      </div>
      <div class="stats-slide">
       <div class="stats-card" style="border-top: 3px solid #3973c6;">
        <div class="stats-number" id="totalAssignments">--</div>
        <div class="stats-label">งานทั้งหมด</div>
       </div>
      </div>
      <div class="stats-slide">
       <div class="stats-card submitted-card">
        <div class="stats-number" id="totalSubmitted">--</div>
        <div class="stats-label">งานที่ส่ง</div>
       </div>
      </div>
      <div class="stats-slide">
       <div class="stats-card missing-card">
        <div class="stats-number" id="totalMissing">--</div>
        <div class="stats-label">งานที่ยังไม่ส่ง</div>
       </div>
      </div>
     </div>
     <div class="stats-dots" aria-label="เลือกชุดสถิติ">
      <button class="stats-dot is-active" type="button" aria-label="ชุดที่ 1" aria-current="true"></button><button class="stats-dot" type="button" aria-label="ชุดที่ 2"></button><button class="stats-dot" type="button" aria-label="ชุดที่ 3"></button><button class="stats-dot" type="button" aria-label="ชุดที่ 4"></button>
     </div>
    </div>
    <button id="stats-room-toggle" class="stats-toggle" type="button" aria-expanded="false" aria-controls="stats-room-panel"><span>สถิติการส่งงานรายห้อง</span><span class="stats-more">กดดูเพิ่มเติม</span></button>
    <div id="stats-room-panel" class="hidden stats-details">
     <div class="stats-options" role="group" aria-label="ตัวเลือกสถิติรายห้อง"></div>
     <div id="subject-room-stats" class="subject-room-stats hidden" aria-live="polite"></div>
    </div>
    <div class="stats-footer">
     <span id="statsStatus">กำลังโหลดข้อมูล...</span><button id="stats-refresh-btn" type="button" onclick="loadWebsiteStats(true)">รีเฟรชข้อมูล</button>
    </div>
   </section>
  <!-- ปุ่มติดต่อครูเดิม : ซ่อนไว้ เพราะใช้ปุ่มลอยแทน -->
<div class="hidden">
  <a href="https://line.me/ti/p/-ujeXIC1hS"
     data-template-id="teacher-contact-button">
    ติดต่อคุณครูผู้สอน
  </a>
</div>
   <footer class="mt-6 text-center border-t border-purple-100 pt-6">
    <p data-template-id="teacher-credit" class="canva-text" style="color: rgb(55, 65, 81); font-weight: 500; font-style: normal; font-size: 14px;">คุณครูนที
อดิศักดิ์ สามา</p>
   </footer>
  </main>

   <!-- ปุ่มติดต่อครูแบบลอย -->
    <a
  id="contact-teacher"
  href="https://line.me/ti/p/-ujeXIC1hS"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="ติดต่อครูผ่าน LINE"
>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 5.64 2 10.13c0 2.52 1.39 4.77 3.57 6.24L4.8 20l4.12-2.13c.98.25 2.01.39 3.08.39 5.52 0 10-3.64 10-8.13S17.52 2 12 2z"/>
  </svg>
  <span>ติดต่อครู</span>
</a>
    
<!-- TEACHER LOGIN CARD -->
<div class="teacher-login-card">
  <div class="teacher-login-icon">
    <i data-lucide="graduation-cap"></i>
  </div>

  <h3>ระบบสำหรับครู</h3>
  <p>เข้าสู่ระบบเพื่อจัดการข้อมูลและติดตามผลการเรียนของนักเรียน</p>

  <button type="button" id="teacher-login-open" class="teacher-login-open">
    <i data-lucide="log-in"></i>
    <span>เข้าสู่ระบบครู</span>
  </button>
</div>

<!-- TEACHER LOGIN MODAL -->
<div id="teacher-login-modal" class="teacher-login-modal" hidden>
  <div class="teacher-login-backdrop" id="teacher-login-backdrop"></div>

  <div class="teacher-login-box">
    <button type="button" id="teacher-login-close" class="teacher-login-close">
      <i data-lucide="x"></i>
    </button>

    <div class="teacher-login-icon">
      <i data-lucide="graduation-cap"></i>
    </div>

    <h2>เข้าสู่ระบบครู</h2>
    <p>ระบบจัดการข้อมูลการเรียนรู้</p>

    <form id="teacher-login-form">
      <label for="teacher-username">ชื่อผู้ใช้</label>
      <input
        type="text"
        id="teacher-username"
        autocomplete="username"
        required
      >

      <label for="teacher-password">รหัสผ่าน</label>
      <input
        type="password"
        id="teacher-password"
        placeholder="กรอกรหัสผ่าน"
        autocomplete="current-password"
        required
      >

      <p id="teacher-login-message" role="status"></p>

      <button type="submit" class="teacher-login-submit">
        เข้าสู่ระบบ
      </button>
    </form>

    <div class="teacher-login-footer">
      สำหรับครูและผู้ดูแลระบบเท่านั้น
    </div>
  </div>
</div>
   
<dialog id="teacher-room-dialog" class="teacher-dialog">
  <form id="teacher-room-form" method="dialog">
    <h3>สร้างห้องใหม่จากแม่แบบ</h3>
    <p class="teacher-dialog-hint">ระบบจะคัดลอกชีตงานและชีตคะแนนจากห้องต้นแบบ แล้วล้างข้อมูลเดิมให้เอง</p>
    <label>วิชา (ชื่อคีย์ ตรงกับวิชาเดิมเพื่อใช้ห้องของวิชานั้นเป็นแม่แบบ)
      <input id="new-room-subject" list="new-room-subject-list" required maxlength="40" autocomplete="off">
    </label>
    <datalist id="new-room-subject-list"></datalist>
    <label>ชื่อวิชาที่แสดง
      <input id="new-room-subject-label" maxlength="80" autocomplete="off">
    </label>
    <label>ห้อง (ตัวอักษรอังกฤษ/ตัวเลข ไม่เกิน 8 ตัว)
      <input id="new-room-room" required maxlength="8" pattern="[0-9A-Za-z]{1,8}" autocomplete="off">
    </label>
    <label>ชื่อห้องที่แสดง
      <input id="new-room-room-label" maxlength="40" placeholder="เช่น ม.2/5" autocomplete="off">
    </label>
    <label>รายชื่อนักเรียน (แถวละ 1 คน: เลขที่ รหัส ชื่อ ชื่อเล่น — วางจาก Excel ได้ สูงสุด 40 คน)
      <input type="file" id="new-room-students-file" accept=".xlsx,.xls,.csv" style="margin-bottom:6px">
      <textarea id="new-room-students" rows="8" required></textarea>
    </label>
    <p id="new-room-message" aria-live="polite"></p>
    <div class="teacher-dialog-actions">
      <button type="button" id="new-room-cancel" class="teacher-tool-button">ยกเลิก</button>
      <button type="submit" id="new-room-submit" class="teacher-tool-button is-primary">สร้างห้อง</button>
    </div>
  </form>
</dialog>
<dialog id="teacher-delta-dialog" class="teacher-dialog">
  <form id="teacher-delta-form" method="dialog">
    <h3 id="teacher-delta-title">+1 คะแนน</h3>
    <p class="teacher-dialog-hint" id="teacher-delta-work"></p>
    <label class="teacher-dialog-hint"><input type="checkbox" id="teacher-delta-all"> เลือกทั้งหมด</label>
    <div id="teacher-delta-list" class="teacher-check-list" style="max-height:18rem"></div>
    <p class="teacher-dialog-hint">คนที่ยังไม่ส่งจะถูกเปลี่ยนเป็น "ส่งแล้ว" พร้อมคะแนน ส่วน "ล้างคะแนน" จะเอา +1/-1 ของคนที่เลือกออก</p>
    <p id="teacher-delta-message" class="teacher-dialog-message" aria-live="polite"></p>
    <div class="teacher-dialog-actions">
      <button type="button" id="teacher-delta-cancel" class="teacher-tool-button">ปิด</button>
      <button type="button" id="teacher-delta-clear" class="teacher-tool-button">ล้างคะแนน</button>
      <button type="submit" id="teacher-delta-submit" class="teacher-tool-button is-primary">บันทึก</button>
    </div>
  </form>
</dialog>

<dialog id="teacher-copy-dialog" class="teacher-dialog">
  <form id="teacher-copy-form" method="dialog">
    <h3>คัดลอกงานไปห้องอื่น</h3>
    <p class="teacher-dialog-hint" id="teacher-copy-source"></p>
    <fieldset class="teacher-fieldset">
      <legend>งานที่จะคัดลอก</legend>
      <div id="teacher-copy-works" class="teacher-check-list"></div>
    </fieldset>
    <fieldset class="teacher-fieldset">
      <legend>ห้องปลายทาง</legend>
      <div id="teacher-copy-rooms" class="teacher-check-list"></div>
    </fieldset>
    <p class="teacher-dialog-hint">งานที่มีชื่อซ้ำในห้องปลายทางจะถูกข้าม และกำหนดส่งจะถูกคัดลอกไปด้วย</p>
    <p id="teacher-copy-message" class="teacher-dialog-message" aria-live="polite"></p>
    <div class="teacher-dialog-actions">
      <button type="button" id="teacher-copy-cancel" class="teacher-tool-button">ปิด</button>
      <button type="submit" id="teacher-copy-submit" class="teacher-tool-button is-primary">คัดลอก</button>
    </div>
  </form>
</dialog>
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" defer></script>
<script>
  window.__SUPABASE_CONFIG = {
    url: "https://arcrucyzhjbsckjjabap.supabase.co",
    anonKey: "sb_publishable_gVuB5HUiKDoMMkwEWMjkFw_d5POs_e6"
  };
</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js" defer></script>
<script src="app-ui.js?v=3" defer></script>
<script src="exam-split.js?v=13" defer></script>
<script src="grade.js?v=7" defer></script>
<script src="script.js?v=109" defer></script>
<script src="poster.js?v=11" defer></script>
<script src="exam-paper.js?v=1" defer></script>
<script src="exam.js?v=36" defer></script>
<script src="class.js?v=14" defer></script>
<script src="teacher-tools.js?v=8" defer></script>
<script src="teacher-nav.js?v=13" defer></script>
<script src="refresh.js?v=2" defer></script>
<script src="student-ui.js?v=6" defer></script>
 


<!-- ==========================================
     TEACHER DASHBOARD
     ใช้ธีมเดียวกับ Student Dashboard
========================================== -->

<section id="teacher-dashboard" class="hidden min-h-screen w-full">

  <div class="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">

    <!-- HEADER -->
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-purple-600">TEACHER SYSTEM</p>
        <h1 class="text-2xl font-bold text-gray-800">
          ระบบจัดการชั้นเรียน
        </h1>
        <p id="teacher-welcome" class="mt-1 text-sm text-gray-500">
          ยินดีต้อนรับครูผู้สอน
        </p>
      </div>

      <button
        type="button"
        id="teacher-dashboard-logout"
        class="rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-purple-700 shadow-sm hover:bg-purple-50">
        ออกจากระบบ
      </button>
    </header>

    <!-- OVERVIEW -->
    <section class="mb-8">
<!-- ภาพรวมสถานะงาน -->
<section id="teacher-overview-card" class="teacher-card">
  <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
    <h2 id="teacher-overview-title"
        class="text-lg font-bold text-gray-800">
      สถานะงานทุกห้อง
    </h2>

    <button
      id="teacher-overview-refresh"
      type="button"
      class="rounded-lg border border-purple-200 bg-white px-4 py-2
             text-sm font-medium text-purple-700 hover:bg-purple-50">
      รีเฟรชข้อมูล
    </button>
  </div>

  <div class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">

    <!-- งานทั้งหมด -->
    <div class="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
      <p class="text-sm text-gray-500">งานทั้งหมด</p>
      <p id="teacher-overview-total-work"
         class="mt-2 text-3xl font-bold text-purple-700">—</p>
      <p class="mt-1 text-xs text-gray-400">รายการ</p>
    </div>

    <!-- ส่งแล้ว -->
    <div class="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
      <p class="text-sm text-gray-500">ส่งแล้ว</p>
      <p id="teacher-overview-submitted"
         class="mt-2 text-3xl font-bold text-green-600">—</p>
      <p class="mt-1 text-xs text-gray-400">รายการ</p>
    </div>

    <!-- ยังไม่ส่ง -->
    <div class="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
      <p class="text-sm text-gray-500">ยังไม่ส่ง</p>
      <p id="teacher-overview-missing"
         class="mt-2 text-3xl font-bold text-red-600">—</p>
      <p class="mt-1 text-xs text-gray-400">รายการ</p>
    </div>

    <!-- ส่งช้า -->
    <div class="rounded-2xl border border-yellow-100 bg-white p-5 shadow-sm">
      <p class="text-sm text-gray-500">ส่งช้า</p>
      <p id="teacher-overview-late"
         class="mt-2 text-3xl font-bold text-yellow-600">—</p>
      <p class="mt-1 text-xs text-gray-400">รายการ</p>
    </div>

    <!-- ไม่มีสิทธิ์ส่ง -->
    <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p class="text-sm text-gray-500">ไม่มีสิทธิ์ส่ง</p>
      <p id="teacher-overview-no-permission"
         class="mt-2 text-3xl font-bold text-gray-800">—</p>
      <p class="mt-1 text-xs text-gray-400">รายการ</p>
    </div>

  </div>

</section>

<!-- สถิติเชิงลึก (การ์ดแยก) -->
<section id="teacher-analytics-card" class="teacher-card">
  <div id="teacher-analytics" class="teacher-analytics" aria-live="polite"></div>
</section>

<!-- ข้อสอบออนไลน์ (ทางเข้า) -->
<section id="teacher-exam-entry" class="teacher-card">
  <div class="teacher-card-head">
    <div>
      <h2 class="text-lg font-bold text-gray-800">ข้อสอบออนไลน์</h2>
      <p class="mt-1 text-sm text-gray-500">คลังข้อสอบ มอบหมายให้ห้องที่ต้องการ และติดตามการสอบแบบเรียลไทม์</p>
    </div>
    <button type="button" id="teacher-exam-open" class="teacher-tool-button">เปิดระบบข้อสอบ</button>
  </div>
  <p id="teacher-exam-entry-info" class="teacher-exam-entry-info"></p>
</section>


   <!-- ROOM SELECTION -->
<section id="teacher-exam-panel" class="hidden teacher-card"></section>

<section id="teacher-review-card" class="teacher-card tt-card">
<h2 class="text-lg font-bold text-gray-800">ตรวจสอบสำหรับครู</h2>
<section id="teacher-requests-card" class="tt-part">
  <div class="teacher-card-head">
    <h2 class="text-lg font-bold text-gray-800">คำขอตรวจสอบจากนักเรียน <span id="teacher-requests-count" class="menu-badge hidden"></span></h2>
    <button type="button" id="teacher-requests-refresh" class="teacher-tool-button">รีเฟรช</button>
  </div>
  <div id="teacher-requests-list" style="max-height:22rem;overflow-y:auto"></div>
</section>
</section>

<section id="teacher-room-selection" class="teacher-card">
      <div class="mb-4">
        <button type="button" id="teacher-create-room-open" class="teacher-tool-button hidden" style="padding:.55rem 1.1rem;font-size:.95rem;min-height:2.7rem;line-height:1.2;float:right;margin-left:6px">+ สร้างห้องใหม่</button>
        
        <button type="button" id="teacher-backup-all" class="teacher-tool-button dl-btn" style="padding:.55rem 1.1rem;font-size:.95rem;min-height:2.7rem;line-height:1.2;float:right">สำรองทุกห้อง</button>
        <h2 class="text-lg font-bold text-gray-800">
          เลือกห้องเรียน
        </h2>
        <p class="mt-1 text-sm text-gray-500">
          เลือกห้องที่ต้องการตรวจสอบข้อมูลและจัดการเรียนการสอน
        </p>
      </div>

      <div id="teacher-room-grid" class="teacher-room-groups"><p class="text-sm text-gray-500">กำลังโหลดรายการห้อง...</p></div>
    </section>


<!-- TEACHER ROOM DETAIL -->
<section id="teacher-room-detail" class="hidden mt-8">

  <div class="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">

    <!-- HEADER -->
    <div class="flex items-center justify-between gap-3">
      <div>
        <p id="teacher-room-subject" class="text-sm font-medium text-purple-600">
          รายวิชา
        </p>
        <h2 id="teacher-room-title" class="mt-1 text-xl font-bold text-gray-800">
          ห้องเรียน
        </h2>
        <p id="teacher-room-total" class="mt-1 text-sm text-gray-500">
          นักเรียน 0 คน
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button type="button" id="teacher-delete-room" class="teacher-delete-button hidden">ลบห้องนี้</button>
        <button type="button" id="teacher-room-back"
          class="rounded-xl border border-purple-200 px-4 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50">
          กลับ
        </button>
      </div>
    </div>

    <!-- MANAGEMENT MENU -->
    <div id="teacher-management-menu" class="mt-6">
      <h3 class="mb-4 font-bold text-gray-800">
        เลือกประเภทข้อมูลที่ต้องการจัดการ
      </h3>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">

        <button type="button" id="teacher-open-jobs"
          class="rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm hover:border-purple-400 hover:bg-purple-50">
          <span class="teacher-card-icon text-purple-600" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12.5 8h4"/></svg></span>
          <span class="mt-3 block text-lg font-bold text-gray-800">
            จัดการงาน
          </span>
          <span class="mt-1 block text-sm text-gray-500">
            ตรวจสอบสถานะการส่งงานและเพิ่มงาน
          </span>
        </button>

        <button type="button" id="teacher-open-scores"
          class="rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm hover:border-purple-400 hover:bg-purple-50">
          <span class="teacher-card-icon text-purple-600" aria-hidden="true">123</span>
          <span class="mt-3 block text-lg font-bold text-gray-800">
            จัดการคะแนน
          </span>
          <span class="mt-1 block text-sm text-gray-500">
            ตรวจสอบและกรอกคะแนนนักเรียน
          </span>
        </button>

        <button type="button" id="teacher-open-messages"
          class="rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm hover:border-purple-400 hover:bg-purple-50">
          <span class="teacher-card-icon text-purple-600" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 10v4a1 1 0 0 0 1 1h3l9 5V4L7 9H4a1 1 0 0 0-1 1z"/><path d="M19 9.5a4 4 0 0 1 0 5"/><path d="M7 15l1.2 5h2.3l-1-4.4"/></svg></span>
          <span class="mt-3 block text-lg font-bold text-gray-800">
            ประกาศและป๊อปอัป
          </span>
          <span class="mt-1 block text-sm text-gray-500">
            พิมพ์ประกาศและข้อความป๊อปอัปให้นักเรียน
          </span>
        </button>

        <button type="button" id="teacher-open-picker"
          class="rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm hover:border-purple-400 hover:bg-purple-50">
          <span class="teacher-card-icon text-purple-600" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/></svg></span>
          <span class="mt-3 block text-lg font-bold text-gray-800">สุ่มชื่อ / จัดกลุ่ม</span>
          <span class="mt-1 block text-sm text-gray-500">สุ่มเรียกชื่อและแบ่งกลุ่มนักเรียน</span>
        </button>

        <button type="button" id="teacher-open-materials"
          class="rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm hover:border-purple-400 hover:bg-purple-50">
          <span class="teacher-card-icon text-purple-600" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 6.5C10.3 5.3 7.8 4.8 4 5v13c3.8-.2 6.3.3 8 1.5 1.7-1.2 4.2-1.7 8-1.5V5c-3.8-.2-6.3.3-8 1.5z"/><path d="M12 6.5v13"/></svg></span>
          <span class="mt-3 block text-lg font-bold text-gray-800">เอกสารประกอบการเรียน</span>
          <span class="mt-1 block text-sm text-gray-500">ใบความรู้ สไลด์ และลิงก์คลิป</span>
        </button>

      </div>
    </div>


    <!-- ANNOUNCEMENT & POPUP MANAGEMENT -->
    <div id="teacher-messages-view" class="hidden mt-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-lg font-bold text-gray-800">ประกาศและป๊อปอัป</h3>
        <button type="button" id="teacher-messages-back"
          class="rounded-xl border border-purple-200 px-4 py-2 text-sm text-purple-700">
          กลับไปเมนู
        </button>
      </div>

      <div id="msg-compose" class="msg-compose" data-kind="announcement" data-mode="text">
        <div class="msg-step">1. ส่งเป็นแบบไหน</div>
        <div class="msg-seg" role="group" aria-label="ส่งเป็นแบบไหน">
          <button type="button" data-msg-kind="announcement" aria-pressed="true">ประกาศ<small>อยู่ในหน้าของนักเรียน</small></button>
          <button type="button" data-msg-kind="popup" aria-pressed="false">ป๊อปอัป<small>เด้งขึ้นมาให้เห็น</small></button>
        </div>

        <div class="msg-step">2. จะส่งอะไร</div>
        <div class="msg-seg" role="group" aria-label="จะส่งอะไร">
          <button type="button" data-msg-mode="text" aria-pressed="true">พิมพ์ข้อความ<small>ส่งทั้งห้อง</small></button>
          <button type="button" data-msg-mode="score" aria-pressed="false">คะแนนของแต่ละคน<small>เลือกเลขที่ได้</small></button>
        </div>
        <select id="pick-kind" aria-label="ส่งเป็น"><option value="announcement">ประกาศ</option><option value="popup">ป๊อปอัป</option></select>

        <div data-msg-show="announcement text">
          <div class="msg-step">3. พิมพ์ประกาศ</div>
          <textarea id="teacher-announcement-all" rows="4" placeholder="พิมพ์ประกาศ" aria-label="ข้อความประกาศ"></textarea>
          <button type="button" class="msg-send" data-send-all="announcement">ส่งประกาศให้ทั้งห้อง</button>
        </div>

        <div data-msg-show="popup text">
          <div class="msg-step">3. หัวข้อและข้อความป๊อปอัป</div>
          <input id="teacher-popup-title" type="text" placeholder="หัวข้อ เช่น แจ้งคะแนนเก็บ" aria-label="หัวข้อป๊อปอัป">
          <button type="button" id="teacher-popup-title-save">บันทึกเฉพาะหัวข้อ (ไม่ส่งข้อความ)</button>
          <textarea id="teacher-popup-all" rows="4" placeholder="พิมพ์ข้อความ" aria-label="ข้อความป๊อปอัป"></textarea>
          <button type="button" class="msg-send" data-send-all="popup">ส่งป๊อปอัปให้ทั้งห้อง</button>
        </div>

        <div data-msg-show="score">
          <div class="msg-step">3. เลือกช่องคะแนน</div>
          <div id="pick-cols" class="pick-cols" role="radiogroup" aria-label="เลือกช่องคะแนน"></div>
          <p class="msg-hint">แต่ละคนจะเห็นเฉพาะคะแนนของตัวเอง ถ้าส่งเป็นป๊อปอัป ชื่อช่องจะเป็นหัวข้อให้อัตโนมัติ</p>
          <button type="button" class="msg-send" id="pick-open">ต่อไป: เลือกเลขที่</button>
          <p id="pick-result" class="msg-hint" aria-live="polite"></p>
        </div>
      </div>
      <script>
        document.getElementById("msg-compose").addEventListener("click", function (event) {
          var button = event.target.closest("[data-msg-kind], [data-msg-mode]");
          if (!button) return;
          var kind = button.getAttribute("data-msg-kind");
          if (kind) { this.dataset.kind = kind; document.getElementById("pick-kind").value = kind; }
          else this.dataset.mode = button.getAttribute("data-msg-mode");
          button.parentNode.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
        });
      </script>

      <details class="msg-each">
        <summary>ข้อความรายคน (ดู แก้ไข หรือล้าง)</summary>
        <p class="msg-hint" style="margin:0 0 10px">พิมพ์ในช่องของคนนั้นแล้วแตะที่อื่นเพื่อบันทึก ลบข้อความออกหมดเพื่อยกเลิก</p>
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" class="teacher-tool-button" data-clear-msg="announcement">ล้างประกาศทั้งหมด</button>
        <button type="button" class="teacher-tool-button" data-clear-msg="popup">ล้างป๊อปอัปทั้งหมด</button>
        <button type="button" class="teacher-tool-button" data-clear-msg="all" style="border-color:#e0a0a0;color:#b91c1c">ล้างข้อมูลทั้งหมด</button>
        <span id="clear-msg-result" aria-live="polite" class="text-sm text-gray-600"></span>
      </div>
      <div class="overflow-x-auto">
        <table class="teacher-message-table">
          <thead><tr><th>เลขที่</th><th>ชื่อ-นามสกุล</th><th>ประกาศ</th><th>ป๊อปอัป</th></tr></thead>
          <tbody id="teacher-messages-body"></tbody>
        </table>
      </div>
      </details>
    </div>

    <!-- JOB MANAGEMENT -->
    <div id="teacher-jobs-view" class="hidden mt-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-lg font-bold text-gray-800">ตารางจัดการงาน</h3>
        <button type="button" id="teacher-jobs-back"
          class="rounded-xl border border-purple-200 px-4 py-2 text-sm text-purple-700">
          กลับไปเมนู
        </button>
      </div>
      
<div class="mb-4">
  <button type="button" id="teacher-add-job"
    class="rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700">
    + เพิ่มงาน
  </button>
</div>

<!-- WORK CARDS -->
<div class="mb-5">
  <h4 class="mb-3 text-sm font-semibold text-gray-600">
    เลือกงานที่ต้องการตรวจสอบ
  </h4>

  <div id="teacher-work-cards"
    class="flex gap-3 overflow-x-auto pb-3">
  </div>
</div>

<!-- SELECTED WORK TABLE -->
<div class="mb-3">
  <h4 id="teacher-selected-work-title"
    class="text-lg font-bold text-purple-700">
    เลือกงานที่ต้องการดู
  </h4>
  <p class="mt-1 text-xs text-gray-500">
    แสดงสถานะการส่งงานเฉพาะงานที่เลือก
  </p>
</div>

<div id="teacher-work-tools" class="teacher-work-tools hidden">
  <div class="wt-due">
    <label class="teacher-tool-field">กำหนดส่ง
      <input type="date" id="teacher-work-due">
    </label>
    <button type="button" id="teacher-clear-due" class="teacher-tool-button" title="ล้างกำหนดส่งของงานนี้">ล้างกำหนดส่ง</button>
  </div>
  <div class="wt-grid">
    <button type="button" id="teacher-copy-open" class="teacher-tool-button" title="คัดลอกหัวข้อและกำหนดส่งไปห้องอื่น">คัดลอกงานไปห้องอื่น</button>
    <button type="button" id="teacher-copy-line" class="teacher-tool-button">คัดลอกสรุปงานค้าง</button>
    <button type="button" id="teacher-delta-plus" class="teacher-tool-button">+1 คะแนน</button>
    <button type="button" id="teacher-delta-minus" class="teacher-tool-button">-1 คะแนน</button>
  </div>
</div>

      <div class="teacher-filter-bar">
        <input id="teacher-job-search" type="search" placeholder="ค้นหาชื่อ / รหัส / เลขที่" aria-label="ค้นหานักเรียน" autocomplete="off">
        <label title="รวมคนที่ไม่มาโรงเรียน"><input id="teacher-job-pending-only" type="checkbox"> เฉพาะคนที่ยังไม่ส่ง</label>
        <span id="teacher-job-filter-count" aria-live="polite"></span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left text-sm">
          <thead id="teacher-jobs-head" class="bg-purple-50"></thead>
          <tbody id="teacher-jobs-body" class="divide-y divide-gray-100"></tbody>
        </table>
      </div>
    </div>

    <!-- SCORE MANAGEMENT -->
    <div id="teacher-scores-view" class="hidden mt-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-lg font-bold text-gray-800">ตารางจัดการคะแนน</h3>
        <button type="button" id="teacher-scores-back"
          class="rounded-xl border border-purple-200 px-4 py-2 text-sm text-purple-700">
          กลับไปเมนู
        </button>
      </div>

      <div class="mb-4">
        <button type="button" id="teacher-add-score"
          class="rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700">
          + เพิ่มหัวข้อคะแนน
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left text-sm">
          <thead id="teacher-scores-head" class="bg-purple-50"></thead>
          <tbody id="teacher-scores-body" class="divide-y divide-gray-100"></tbody>
        </table>
      </div>
    </div>

  </div>
</section>

    </section>
  </div>
</section>

<script>
/* เปิดหน้าต่างงานค้าง: เลื่อนปุ่มติดต่อครูขึ้นเหนือหน้าต่าง / ปิดแล้วกลับที่เดิม */
(function () {
  var modal = document.getElementById('pending-work-modal');
  var btn = document.getElementById('contact-teacher');
  if (!modal || !btn) return;
  var sheet = modal.firstElementChild;
  function place() {
    if (modal.classList.contains('hidden')) {
      btn.style.removeProperty('bottom');
      return;
    }
    var bottom = modal.clientHeight - sheet.offsetTop + 12;
    var max = modal.clientHeight - btn.offsetHeight - 8;
    btn.style.setProperty('bottom', Math.min(bottom, max) + 'px', 'important');
  }
  new MutationObserver(place).observe(modal, { attributes: true, attributeFilter: ['class'] });
  if (window.ResizeObserver) new ResizeObserver(place).observe(sheet);
  window.addEventListener('resize', place);
})();
</script>
<script>
/* ไอคอนและหมวดในเมนูข้าง + เลื่อนหน้าให้หัวข้อไม่ถูกบัง */
window.addEventListener('load', function () {
  var menu = document.getElementById('main-menu');
  if (!menu) return;
  function add(sel, icon, group) {
    var b = menu.querySelector(sel);
    if (!b) return;
    if (group) {
      var p = document.createElement('p');
      p.className = 'menu-group';
      p.textContent = group;
      p.setAttribute('data-g', ({'ข้อมูลของฉัน':'1','งานและเอกสาร':'2','ผลการเรียน':'3'})[group] || '');
      b.parentNode.insertBefore(p, b);
    }
    var i = document.createElement('i');
    i.setAttribute('data-lucide', icon);
    b.insertBefore(i, b.firstChild);
  }
  add('#self-check-menu-item', 'search');
  add('#stats-menu-item', 'chart-pie');
  add('#stats-all-rooms', 'chart-column');
  add('[data-section="info-card"]', 'user', 'ข้อมูลของฉัน');
  add('[data-section="announcements-section"]', 'megaphone');
  add('#online-exam-menu-item', 'pencil-line');
  add('[data-filter="all"]', 'list', 'งานและเอกสาร');
  add('#pending-work-menu-item', 'clock');
  add('#done-work-menu-item', 'circle-check');
  add('#materials-menu-item', 'folder');
  add('[data-section="summary-section"]', 'chart-line', 'ผลการเรียน');
  add('[data-section="exam-section"]', 'file-text');
  add('[data-section="grade-section"]', 'award');
  add('[data-section="all"]', 'layout-grid');
  if (window.lucide) window.lucide.createIcons();
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('#su-nav button');
  if (!b) return;
  var ids = {'งาน':'assignment-section','เอกสาร':'materials-section','คะแนน':'exam-section','เกรด':'grade-section'};
  var id = ids[b.textContent.trim()];
  if (!id) return;
  setTimeout(function () {
    var el = document.getElementById(id);
    var nav = document.querySelector('[data-template-id="top-navigation"]');
    if (!el || !el.offsetParent || !nav) return;
    window.scrollTo({top: el.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 12, behavior: 'smooth'});
  }, 450);
}, true);
</script>
<script>
/* ลากแผ่นงานค้างลงเพื่อปิด (ทุกอุปกรณ์ ลากลงได้อย่างเดียว) */
(function () {
  var modal = document.getElementById('pending-work-modal');
  var closeBtn = document.getElementById('pending-work-close');
  if (!modal || !closeBtn) return;
  var sheet = modal.firstElementChild, list = document.getElementById('pending-work-list');
  var startY = null, dy = 0, id = null;
  function reset(animate) {
    if (animate) sheet.classList.add('su-snap');
    sheet.style.transform = '';
    modal.classList.remove('su-dragging');
    if (animate) setTimeout(function () { sheet.classList.remove('su-snap'); }, 260);
  }
  sheet.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    if (e.target.closest('button')) return;
    var top = e.clientY - sheet.getBoundingClientRect().top;
    var inList = list.contains(e.target);
    if (!(top < 96 || (inList && list.scrollTop <= 0))) return;
    startY = e.clientY; dy = 0; id = e.pointerId;
    try { sheet.setPointerCapture(id); } catch (x) {}
  });
  sheet.addEventListener('pointermove', function (e) {
    if (startY === null || e.pointerId !== id) return;
    dy = Math.max(0, e.clientY - startY);
    if (dy > 4) { modal.classList.add('su-dragging'); sheet.style.transform = 'translateY(' + dy + 'px)'; }
  });
  function end(e) {
    if (startY === null || (e && e.pointerId !== id)) return;
    var far = dy > Math.min(110, sheet.offsetHeight * 0.3);
    startY = null;
    if (far) { sheet.classList.add('su-snap'); sheet.style.transform = 'translateY(100%)';
      setTimeout(function () { closeBtn.click(); sheet.classList.remove('su-snap'); sheet.style.transform = ''; modal.classList.remove('su-dragging'); }, 200);
    } else reset(true);
  }
  /* ให้การลากของเราเป็นตัวเดียวที่คุมแผ่นนี้ (ลากลงได้อย่างเดียว) ไม่ให้ตัวเดิมมาลากขึ้น */
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) {
    modal.addEventListener(t, function (e) { if (sheet.contains(e.target)) e.stopPropagation(); }, { capture: true, passive: true });
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeBtn.click(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeBtn.click(); });
  sheet.addEventListener('pointerup', end);
  sheet.addEventListener('pointercancel', end);
  new MutationObserver(function () { if (modal.classList.contains('hidden') && (sheet.style.transform || modal.classList.contains('su-dragging'))) reset(false); })
    .observe(modal, { attributes: true, attributeFilter: ['class'] });
})();
</script>
<script>
/* ส่วนเสริมหน้านักเรียน: วงแหวน / เหลือกี่วัน / ซ่อนแถบบนตอนเลื่อนลง (ทุกส่วนป้องกันข้อผิดพลาดแยกกัน) */
(function () {
  var MONTHS = {'ม.ค.':0,'ก.พ.':1,'มี.ค.':2,'เม.ย.':3,'พ.ค.':4,'มิ.ย.':5,'ก.ค.':6,'ส.ค.':7,'ก.ย.':8,'ต.ค.':9,'พ.ย.':10,'ธ.ค.':11};
  function parseDue(t) {
    var m = /(\d{1,2})\s*(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{4})/.exec(t);
    var d, mo, y;
    if (m) { d = +m[1]; mo = MONTHS[m[2]]; y = +m[3]; }
    else {
      m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t);
      if (!m) return null;
      d = +m[1]; mo = +m[2] - 1; y = +m[3];
    }
    if (y > 2400) y -= 543;
    return new Date(y, mo, d);
  }
  window.__suParseDue = parseDue;

  /* 1) วงแหวนความคืบหน้า */
  try {
    var bar = document.getElementById('progress-bar');
    var txt = document.getElementById('progress-text');
    var card = bar && bar.closest('[data-template-id="summary-card"]');
    if (bar && txt && card) {
      var ring = document.createElement('div');
      ring.className = 'su-ring';
      ring.innerHTML = '<div class="su-ring-in"><b>0%</b><span>ส่งแล้ว</span></div>';
      var track = bar.parentNode;
      track.parentNode.insertBefore(ring, track);
      var upd = function () {
        var p = parseFloat(bar.style.width);
        if (isNaN(p)) { var m = /(\d+(?:\.\d+)?)\s*%/.exec(txt.textContent || ''); p = m ? +m[1] : 0; }
        p = Math.max(0, Math.min(100, p));
        ring.style.setProperty('--p', p);
        ring.firstChild.firstChild.textContent = Math.round(p) + '%';
      };
      new MutationObserver(upd).observe(bar, { attributes: true, attributeFilter: ['style'] });
      new MutationObserver(upd).observe(txt, { childList: true, characterData: true, subtree: true });
      upd();
    }
  } catch (e) {}

  /* 2) ป้ายเหลือกี่วัน ในการ์ดงานที่ยังไม่ส่ง */
  try {
    var grid = document.getElementById('assignment-grid');
    if (grid) {
      var today = function () { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
      var mark = function () {
        var t0 = today();
        var cards = grid.querySelectorAll('[data-name]');
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i], due = c.querySelector('.assignment-due');
          if (!due || c.querySelector('.su-left')) continue;
          if (c.classList.contains('border-green-500') || c.querySelector('.assignment-status-bar.text-green-700')) continue;
          var txt2 = due.textContent || '';
          if (txt2.indexOf('เกินกำหนด') > -1 || txt2.indexOf('เหลือ') > -1) continue;
          var dt = parseDue(txt2);
          if (!dt || isNaN(dt)) continue;
          var n = Math.round((dt - t0) / 86400000), s = document.createElement('span'), label, cls = '';
          if (n < 0) { label = 'เกินกำหนด ' + (-n) + ' วัน'; cls = ' is-overdue'; }
          else if (n === 0) { label = 'ครบกำหนดวันนี้'; cls = ' is-soon'; }
          else { label = 'เหลือ ' + n + ' วัน'; if (n <= 3) cls = ' is-soon'; }
          s.className = 'su-left' + cls;
          s.textContent = label;
          due.appendChild(s);
        }
      };
      new MutationObserver(mark).observe(grid, { childList: true });
      mark();
    }
  } catch (e) {}

  /* 3) ซ่อนแถบบนตอนเลื่อนลง แสดงตอนเลื่อนขึ้น */
  try {
    var nav = document.querySelector('[data-template-id="top-navigation"]');
    var menu = document.getElementById('main-menu');
    if (nav && !document.body.classList.contains('teacher-mode')) {
      var last = window.pageYOffset, ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var y = window.pageYOffset, open = menu && !menu.classList.contains('hidden');
          if (y < 80 || open || y < last - 6) nav.classList.remove('su-nav-hidden');
          else if (y > last + 6) nav.classList.add('su-nav-hidden');
          last = y; ticking = false;
        });
      }, { passive: true });
    }
  } catch (e) {}
})();
</script>
<script>
/* กำลังค้นหานานเกิน 15 วินาที + หน้าว่างแบบสุภาพ (แต่ละส่วนป้องกันข้อผิดพลาดแยกกัน) */
(function () {
  try {
    var loading = document.getElementById('loading'), slow = document.getElementById('su-slow');
    var retry = document.getElementById('su-retry'), form = document.getElementById('search-form');
    if (loading && slow && retry && form) {
      var timer = null;
      var arm = function () { clearTimeout(timer); slow.style.display = 'none'; timer = setTimeout(function () { slow.style.display = 'block'; }, 15000); };
      var disarm = function () { clearTimeout(timer); timer = null; slow.style.display = 'none'; };
      new MutationObserver(function () {
        if (loading.classList.contains('hidden')) disarm(); else if (!timer) arm();
      }).observe(loading, { attributes: true, attributeFilter: ['class'] });
      retry.addEventListener('click', function () {
        arm();
        if (form.requestSubmit) form.requestSubmit(); else { var b = form.querySelector('[type="submit"]'); if (b) b.click(); }
      });
      if (!loading.classList.contains('hidden')) arm();
    }
  } catch (e) {}

  try {
    var conf = [
      ['announcements-content', 'megaphone', 'ยังไม่มีประกาศ', 'เมื่อครูประกาศ ข้อความจะแสดงที่นี่'],
      ['materials-list', 'folder-open', 'ยังไม่มีเอกสาร', 'เมื่อครูอัปโหลด เอกสารจะแสดงที่นี่'],
      ['assignment-grid', 'inbox', 'ยังไม่มีงานในหมวดนี้', ''],
      ['online-exam-list', 'inbox', 'ยังไม่มีข้อสอบออนไลน์', ''],
      ['exam-grid', 'inbox', 'ยังไม่มีคะแนนสอบ', ''],
      ['due-calendar-list', 'calendar-check', 'ยังไม่มีงานที่ใกล้ครบกำหนด', '']
    ];
    var EMPTY = /^\s*(ยัง)?ไม่มี/;
    var fix = function (c, icon, title, sub) {
      var els = c.children.length ? Array.prototype.slice.call(c.children) : [c];
      var done = false;
      els.forEach(function (el) {
        if (el.classList.contains('su-empty') || el.children.length > 2) return;
        var t = (el.textContent || '').trim();
        if (!t || t.length > 90 || !EMPTY.test(t)) return;
        el.classList.add('su-empty');
        el.textContent = '';
        var ic = document.createElement('span'); ic.className = 'su-empty-ic';
        var i = document.createElement('i'); i.setAttribute('data-lucide', icon); ic.appendChild(i);
        var a = document.createElement('span'); a.className = 'su-empty-t'; a.textContent = title;
        el.appendChild(ic); el.appendChild(a);
        if (sub) { var b = document.createElement('span'); b.className = 'su-empty-s'; b.textContent = sub; el.appendChild(b); }
        done = true;
      });
      if (done && window.lucide) window.lucide.createIcons();
    };
    conf.forEach(function (x) {
      var c = document.getElementById(x[0]);
      if (!c) return;
      var run = function () { try { fix(c, x[1], x[2], x[3]); } catch (e) {} };
      new MutationObserver(run).observe(c, { childList: true });
      run();
    });
  } catch (e) {}
})();
</script>
</body></html>
