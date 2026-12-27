/* ฟอนต์ประจำระบบ: ตัวไทย Loma + ตัวเลข/อังกฤษ Liberation Sans (ไฟล์อยู่ในโฟลเดอร์ fonts) */
@font-face{font-family:'AppFont';font-style:normal;font-weight:100 500;font-display:swap;src:url(fonts/th-400.woff2) format('woff2');unicode-range:U+0E01-0E5B,U+200B-200D,U+25CC}
@font-face{font-family:'AppFont';font-style:normal;font-weight:600 900;font-display:swap;src:url(fonts/th-700.woff2) format('woff2');unicode-range:U+0E01-0E5B,U+200B-200D,U+25CC}
@font-face{font-family:'AppFont';font-style:normal;font-weight:100 500;font-display:swap;src:url(fonts/latin-400.woff2) format('woff2');unicode-range:U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC,U+2190-2193,U+2212}
@font-face{font-family:'AppFont';font-style:normal;font-weight:600 900;font-display:swap;src:url(fonts/latin-700.woff2) format('woff2');unicode-range:U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC,U+2190-2193,U+2212}
html, body { touch-action: pan-y; }
    body { font-family: 'AppFont', sans-serif; font-size: 14px; line-height: 1.5; }
    h1[data-template-id="main-title"] { font-size: clamp(21px, 5.5vw, 25px); line-height: 1.25; }
    #subtitle { font-size: 14px; }
    .website-stats .stats-number { font-size: clamp(18px, 4.5vw, 22px); }
    .website-stats .stats-label, .website-stats .room-stat-values, .website-stats .stats-subtitle { font-size: 11px; }
    .website-stats .room-stat-title { font-size: 13px; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
    .fade-in { animation: fadeIn 0.4s ease-out forwards; }
    .card-hover { transition: transform 0.2s, box-shadow 0.2s; }
    .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    /* Added: student-specific popup styling, isolated from the existing announcement system. */
    .studentPopup-overlay { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 1rem; background: rgba(30, 24, 60, .42); backdrop-filter: blur(5px); }
    .studentPopup-overlay.hidden { display: none; }
    .studentPopup-card { width: min(100%, 430px); overflow: hidden; border: 1px solid rgba(124, 58, 237, .16); border-radius: 1.25rem; background: #fff; box-shadow: 0 24px 70px rgba(45, 35, 92, .24); animation: studentPopupIn .28s ease-out; }
    .studentPopup-accent { height: 7px; background: linear-gradient(90deg, #7c3aed, #a855f7, #f59e0b); }
    .studentPopup-body { padding: 1.35rem 1.35rem 1.2rem; }
    .studentPopup-icon { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 999px; background: #f1eafe; color: #7c3aed; }
    .studentPopup-value { margin-top: 1rem; padding: 1rem; border-radius: .9rem; background: #fff8e7; color: #7c2d12; font-size: clamp(1.1rem, 4vw, 1.45rem); font-weight: 600; line-height: 1.45; text-align: center; white-space: pre-wrap; overflow-wrap: anywhere; }
    .studentPopup-ack { width: 100%; margin-top: 1rem; border: 0; border-radius: .8rem; background: #7c3aed; color: #fff; padding: .75rem 1rem; font: 500 1rem 'AppFont', sans-serif; cursor: pointer; transition: background .2s, transform .2s; }
    .studentPopup-ack:hover, .studentPopup-ack:focus-visible { background: #6d28d9; transform: translateY(-1px); outline: 3px solid #c4b5fd; outline-offset: 2px; }
    @keyframes studentPopupIn { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .website-stats { width: 100%; padding: 10px 4px; box-sizing: border-box; font-family: 'AppFont', sans-serif; color: #263445; }
    .stats-header { margin-bottom: 10px; }.stats-title { font-size: 16px; font-weight: 600; margin-bottom: 2px; }.stats-subtitle { font-size: 10px; color: #7b8794; }.stats-toggle { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 8px; margin: 4px 0; border: 1px solid #dfd1b5; border-radius: 8px; background: rgba(255,251,235,.72); color: #59677a; font: 600 13px 'AppFont', sans-serif; text-align: left; cursor: pointer; transition: background .2s, color .2s; } #stats-title-toggle { border: 0; background: transparent; padding-left: 0; padding-right: 0; cursor: default; } #stats-room-toggle { margin-top: 22px; } #stats-overview .stats-card { border: 0; box-shadow: none; background: transparent; }.stats-toggle:hover, .stats-toggle:focus-visible { background: rgba(255,251,235,.9); color: #6d28d9; outline: 2px solid #a78bfa; outline-offset: 2px; }.stats-more { padding: 3px 7px; border: 1px solid #8b5cf6; border-radius: 5px; color: #6d28d9; font-size: 10px; white-space: nowrap; }.stats-details { scroll-margin-top: 12px; }.stats-options { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 10px; }.stats-options button { border: 0; background: transparent; color: #59677a; padding: 3px 4px; cursor: pointer; font: 500 11px 'AppFont', sans-serif; text-decoration: underline; }.stats-options button:hover, .stats-options button:focus-visible { color: #6d28d9; outline: 2px solid #c4b5fd; outline-offset: 2px; }
    #main-menu [data-template-id], #main-menu [data-section], #main-menu [data-room-filter], #main-menu > button { transition: background .18s ease, color .18s ease; }
    /* Menu items stay neutral until JavaScript marks exactly one item active. */
    #main-menu [data-template-id]:not(.menu-active), #main-menu [data-section]:not(.menu-active), #main-menu [data-room-filter]:not(.menu-active), #main-menu > button:not(.menu-active) { background: transparent !important; color: #374151 !important; border-radius: 0.5rem; }
    #main-menu .menu-active { background: #7c3aed !important; color: #ffffff !important; border-radius: 0.75rem; }
    #main-menu #stats-all-rooms.menu-active, #main-menu #stats-all-rooms.menu-active:hover, #main-menu #stats-all-rooms.menu-active:focus-visible { background: #7c3aed !important; color: #ffffff !important; }
    #main-menu .menu-active:hover, #main-menu .menu-active:focus-visible { background: #6d28d9 !important; color: #ffffff !important; }
    #main-menu .menu-active-group { background: transparent !important; color: inherit !important; }
    #main-menu .menu-active-group.menu-active { background: #7c3aed !important; color: #ffffff !important; }
    #main-menu .menu-active-group .menu-active { background: #7c3aed !important; color: #ffffff !important; }
    .stats-grid { position: relative; min-height: 78px; width: 100%; padding: 8px; box-sizing: border-box; border-radius: 12px; background: #fff; touch-action: pan-y; user-select: none; cursor: grab; }.stats-grid.is-dragging { cursor: grabbing; }.stats-slide { display: none; grid-template-columns: minmax(0, 1fr); gap: 6px; width: 100%; }.stats-slide.is-active { display: grid; animation: fadeIn 0.35s ease-out; }.stats-card { width: 100%; min-width: 0; padding: 10px 6px; border-radius: 9px; overflow: hidden; text-align: center; background: #fff !important; border: 1px solid #edf0f4; box-shadow: 0 2px 8px rgba(0,0,0,.04); }.stats-slide:nth-child(1) .stats-card { background-color: #eefaf3 !important; background-image: none !important; border-color: #cfeeda; border-top: 3px solid #35a66f !important; }.stats-slide:nth-child(2) .stats-card { background-color: #eff8ff !important; background-image: none !important; border-color: #cfe8f7; border-top: 3px solid #4f8fd9 !important; }.stats-slide:nth-child(3) .stats-card { background-color: #f5f0ff !important; background-image: none !important; border-color: #e2d5fa; border-top: 3px solid #8b5cf6 !important; }.stats-slide:nth-child(4) .stats-card { background-color: #fff1f2 !important; background-image: none !important; border-color: #fecdd3; border-top: 3px solid #e25567 !important; }.views-card { border-top-color: #35a66f !important; }.submitted-card { border-top-color: #8b5cf6 !important; }.missing-card { border-top-color: #e25567 !important; }.stats-icon { font-size: 18px; margin-bottom: 5px; }.stats-number { font-size: clamp(20px, 4vw, 26px); font-weight: 700; line-height: 1.1; margin-bottom: 3px; color: #263445; }.stats-label { font-size: 10px; color: #748091; font-weight: 400; }.stats-dots { display: flex; justify-content: center; gap: 5px; margin-top: 12px; margin-bottom: 20px; }.stats-dot { width: 6px; height: 6px; border: 0; padding: 0; border-radius: 50%; background: #ddd6fe; cursor: pointer; transition: background .25s ease, transform .25s ease, box-shadow .25s ease; }.stats-dot.is-active { background: #6d28d9; transform: scale(1.25); box-shadow: 0 0 0 2px rgba(109,40,217,.14); }.stats-footer { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 9px; font-size: 10px; color: #8993a1; }.stats-footer button { border: none; background: #edf3fc; color: #3973c6; padding: 5px 8px; border-radius: 6px; cursor: pointer; font-size: 10px; }.stats-footer button:hover { background: #dce9fa; }
    #assignment-grid { align-items: stretch; }
    #assignment-grid > [data-pending] { position: relative; border-left-width: 5px; min-height: 84px; display: flex; flex-direction: column; justify-content: center; }
    #assignment-grid > [data-pending] .assignment-status-bar { display: block; margin-top: 7px; padding: 4px 8px; border-radius: 999px; font-size: 11px; line-height: 1.35; font-weight: 600; background: rgba(255,255,255,.65); }
    #assignment-grid > [data-pending] .assignment-pending-label { display: none; }
    #pending-count { display: none; }
#pending-work-modal {
  z-index: 10000 !important;
}
    #pending-work-modal > div { max-width: 365px; border-radius: 16px; }
    #pending-work-list { display: flex; flex-direction: column; gap: 16px; }
    #pending-work-list > div { border-left: 6px solid #ef4444; border-radius: 16px; background: #fee2e2; padding: 24px 22px 20px; box-shadow: 0 5px 12px rgba(127,29,29,.12); }
    #pending-work-list > div.pending-dark-card { background: #991b1b; border-left-color: #7f1d1d; color: #172033; }
    #pending-work-list .pending-work-name { display: block; font-size: 17px; font-weight: 600; line-height: 1.4; color: #172033; }
    #pending-work-list .pending-work-status { display: block; margin-top: 11px; padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,.68); color: #991b1b; font-size: 13px; font-weight: 600; }
    #pending-work-list > div.pending-dark-card .pending-work-status { background: rgba(255,255,255,.68); color: #fff; }
    #pending-work-list > div.pending-dark-card .pending-work-label { color: #172033; }
    #pending-work-total { margin: 0 20px 20px; color: #991b1b; font-size: 17px; font-weight: 700; text-align: center; }
    .subject-room-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }.subject-group-title { grid-column: 1 / -1; margin: 4px 2px 0; font-size: 12px; font-weight: 600; color: #59677a; }.room-stat-card { min-width: 0; padding: 10px; border-radius: 9px; background: #fff; border: 1px solid #edf0f4; box-shadow: 0 2px 8px rgba(0,0,0,.04); }.room-stat-title { font-size: 12px; font-weight: 600; color: #263445; margin-bottom: 6px; }.room-stat-values { display: flex; justify-content: space-between; gap: 6px; font-size: 10px; color: #748091; }.room-stat-values strong { display: block; font-size: 16px; line-height: 1.1; }.room-stat-total strong { color: #3973c6; }.room-stat-submitted strong { color: #31845a; }.room-stat-missing strong { color: #c27a20; }.stats-loading { opacity: .65; pointer-events: none; } @media (max-width: 600px) { .website-stats { padding: 8px; } .stats-grid { gap: 5px; } .stats-card { padding: 9px 5px; } .stats-footer { flex-wrap: wrap; } .subject-room-stats { grid-template-columns: 1fr; } }

/* =====================================
   TOP NAVIGATION - FULL WIDTH
   แถบเมนูเต็มความกว้างด้านบน
===================================== */

nav[data-template-id="top-navigation"],
.canva-menu {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;

  width: 100% !important;
  max-width: none !important;

  margin: 0 !important;
  transform: none !important;

  border-radius: 0 !important;
  box-sizing: border-box !important;

  padding: 12px 18px !important;

  background: #ffffff !important;
  border-bottom: 2px solid #D8C9F5 !important;

  box-shadow: 0 3px 12px rgba(73, 48, 120, 0.12) !important;

  z-index: 100 !important;
}

สำหรับครู
/* =====================================
   TEACHER LOGIN
===================================== */

.teacher-login-open {
  position: fixed;
  top: 78px;
  right: 16px;
  z-index: 95;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 17px;
  border: 0;
  border-radius: 12px;
  background: #7c3aed;
  color: #fff;
  font: 500 14px 'AppFont', sans-serif;
  box-shadow: 0 4px 12px rgba(73,48,120,.2);
  cursor: pointer;
}

.teacher-login-open:hover {
  background: #6d28d9;
}

.teacher-login-modal[hidden] {
  display: none !important;
}

.teacher-login-modal {
  position: fixed;
  inset: 0;
  z-index: 11000;
  display: grid;
  place-items: center;
  padding: 18px;
}

.teacher-login-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(25,18,40,.58);
  backdrop-filter: blur(4px);
}

.teacher-login-box {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 390px;
  padding: 30px 25px;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 15px 50px rgba(0,0,0,.2);
  font-family: 'AppFont', sans-serif;
  animation: studentPopupIn .25s ease;
}

.teacher-login-close {
  position: absolute;
  top: 14px;
  right: 14px;
  border: 0;
  background: transparent;
  color: #777;
  cursor: pointer;
}

.teacher-login-icon {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  margin: 0 auto 14px;
  border-radius: 18px;
  background: #f1eafe;
  color: #7c3aed;
  font-size: 27px;
}

.teacher-login-box h2 {
  margin: 0;
  text-align: center;
  color: #352052;
  font-size: 23px;
}

.teacher-login-box > p {
  margin: 5px 0 24px;
  text-align: center;
  color: #8993a1;
  font-size: 13px;
}

.teacher-login-box label {
  display: block;
  margin: 13px 0 6px;
  color: #374151;
  font-size: 13px;
}

.teacher-login-box input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid #ddd6fe;
  border-radius: 10px;
  outline: none;
  font: 14px 'AppFont', sans-serif;
}

.teacher-login-box input:focus {
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px #f1eafe;
}

.teacher-login-submit {
  width: 100%;
  margin-top: 15px;
  padding: 12px;
  border: 0;
  border-radius: 11px;
  background: #7c3aed;
  color: #fff;
  font: 500 15px 'AppFont', sans-serif;
  cursor: pointer;
}

.teacher-login-submit:hover {
  background: #6d28d9;
}

.teacher-login-footer {
  margin-top: 18px;
  text-align: center;
  color: #9ca3af;
  font-size: 11px;
}

#teacher-login-message {
  min-height: 18px;
  margin: 8px 0 0;
  color: #dc2626;
  font-size: 12px;
}

@media (max-width: 600px) {
  .teacher-login-open {
    top: 72px;
    right: 10px;
    padding: 8px 12px;
    font-size: 12px;
  }

  .teacher-login-box {
    padding: 27px 20px;
  }
}

/* =====================================================
   TEACHER DASHBOARD CSS - COMPACT VERSION
===================================================== */

#teacher-dashboard {
  width: 100%;
  min-height: 100vh;
  background: #f7f5fc;
  color: #29213d;
  padding: 16px 12px;
  box-sizing: border-box;
}

#teacher-dashboard.hidden {
  display: none !important;
}

.teacher-container {
  width: 100%;
  max-width: 1050px;
  margin: 0 auto;
}

/* ===============================
   HEADER
=============================== */

.teacher-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 17px 20px;
  border-radius: 15px;
  color: white;
  background: linear-gradient(120deg, #392064, #7650b5);
  box-shadow: 0 5px 16px rgba(66, 39, 110, .12);
}

.teacher-label {
  font-size: 10px;
  letter-spacing: 1.2px;
  opacity: .8;
  margin-bottom: 5px;
}

.teacher-header h1 {
  font-size: 22px;
  margin: 0 0 5px;
  font-weight: 700;
}

.teacher-header p {
  font-size: 12px;
  margin: 0;
  opacity: .85;
}

.teacher-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 11px;
  background: rgba(255,255,255,.14);
}

.teacher-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: white;
  color: #58358b;
  font-size: 15px;
  font-weight: 700;
}

.teacher-profile strong,
.teacher-profile small {
  display: block;
}

.teacher-profile strong {
  font-size: 12px;
}

.teacher-profile small {
  font-size: 10px;
  opacity: .8;
  margin-top: 2px;
}

/* ===============================
   WELCOME
=============================== */

.teacher-welcome {
  margin: 20px 0 13px;
}

.teacher-welcome h2 {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 4px;
}

.teacher-welcome p {
  color: #817991;
  font-size: 12px;
  margin: 0;
}

/* ===============================
   STATISTICS
=============================== */

.teacher-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
  margin: 15px 0 24px;
}

.teacher-stat-card {
  background: white;
  border: 1px solid #eee9f6;
  border-radius: 13px;
  padding: 14px;
  box-shadow: 0 2px 8px rgba(40, 20, 70, .035);
}

.teacher-stat-card span,
.teacher-stat-card small {
  display: block;
  color: #817991;
  font-size: 11px;
}

.teacher-stat-card strong {
  display: block;
  font-size: 23px;
  color: #65439a;
  margin: 5px 0 3px;
}

/* ===============================
   MENU
=============================== */

.teacher-section-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 11px;
}

.teacher-menu-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.teacher-menu-card {
  text-align: left;
  border: 1px solid #eee9f6;
  border-radius: 14px;
  padding: 15px;
  background: white;
  color: #29213d;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 145px;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  font-family: inherit;
}

.teacher-menu-card:hover {
  transform: translateY(-2px);
  border-color: #bda5df;
  box-shadow: 0 6px 16px rgba(70, 40, 110, .08);
}

.teacher-menu-icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  background: #f1eafb;
  border-radius: 11px;
  font-size: 19px;
  margin-bottom: 9px;
}

/* หัวข้อเมนู */
.teacher-menu-card strong {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
  line-height: 1.4;
}

/* คำอธิบายใต้หัวข้อ */
.teacher-menu-card small {
  color: #817991;
  font-size: 11px;
  font-weight: 400;
  line-height: 1.5;
}

.teacher-menu-arrow {
  color: #7048a8;
  font-size: 11px;
  font-weight: 600;
  margin-top: auto;
  padding-top: 9px;
}

/* ===============================
   BOTTOM ACTIONS
=============================== */

.teacher-bottom-actions {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 22px;
  padding-top: 15px;
  border-top: 1px solid #e9e3f1;
}

.teacher-bottom-actions button {
  border: 1px solid #e2d9ef;
  background: white;
  color: #62418e;
  border-radius: 9px;
  padding: 9px 13px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

#teacher-logout-button {
  color: #c24141;
  border-color: #f1dada;
}

/* ===============================
   PAGE CONTENT
=============================== */

#teacher-page-content {
  margin-top: 18px;
  padding: 15px;
  border-radius: 13px;
  background: white;
  border: 1px solid #eee9f6;
}

#teacher-page-content.hidden {
  display: none !important;
}

/* ===============================
   MOBILE
=============================== */

@media (max-width: 700px) {

  #teacher-dashboard {
    padding: 12px 10px;
  }

  .teacher-header {
    padding: 15px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .teacher-header h1 {
    font-size: 20px;
  }

  .teacher-profile {
    width: 100%;
    box-sizing: border-box;
  }

  .teacher-welcome {
    margin: 17px 0 11px;
  }

  .teacher-welcome h2 {
    font-size: 16px;
  }

  .teacher-stats-grid {
    grid-template-columns: 1fr;
    gap: 8px;
    margin: 12px 0 20px;
  }

  .teacher-stat-card {
    padding: 12px 14px;
  }

  .teacher-stat-card strong {
    font-size: 21px;
  }

  .teacher-menu-grid {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .teacher-menu-card {
    min-height: 0;
    padding: 13px;
  }

  .teacher-menu-icon {
    width: 34px;
    height: 34px;
    font-size: 17px;
    margin-bottom: 7px;
  }

  .teacher-menu-card strong {
    font-size: 13px;
  }

  .teacher-menu-card small {
    font-size: 11px;
  }

  .teacher-menu-arrow {
    padding-top: 7px;
  }

  .teacher-bottom-actions {
    flex-direction: column;
    gap: 8px;
  }

  .teacher-bottom-actions button {
    width: 100%;
  }

  #teacher-page-content {
    margin-top: 14px;
    padding: 12px;
  }
}

/* END TEACHER DASHBOARD CSS */

/* =====================================================
   TEACHER STUDENT MANAGEMENT CSS
===================================================== */

#teacher-student-management {
  min-height: 100vh;
  padding: 24px 16px;
  background: #f7f5fc;
  color: #29213d;
  box-sizing: border-box;
}

#teacher-student-management.hidden {
  display: none !important;
}

.tsm-container {
  max-width: 1100px;
  margin: auto;
}

.tsm-heading {
  margin-bottom: 22px;
}

.tsm-heading h2 {
  font-size: 25px;
  font-weight: 800;
  margin: 18px 0 5px;
}

.tsm-heading p {
  color: #817991;
  font-size: 13px;
  margin: 0;
}

#tsm-back-dashboard {
  border: 1px solid #e2d9ef;
  background: white;
  color: #62418e;
  padding: 10px 15px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}

.tsm-panel {
  background: white;
  border: 1px solid #eee9f6;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 3px 12px rgba(40,20,70,.04);
}

.tsm-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.tsm-panel label,
.tsm-editor label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 7px;
}

.tsm-panel select,
.tsm-search-row input,
.tsm-editor input {
  width: 100%;
  min-height: 43px;
  padding: 10px 12px;
  border: 1px solid #e5deef;
  border-radius: 10px;
  background: white;
  color: #29213d;
  font-family: inherit;
  font-size: 13px;
  box-sizing: border-box;
  outline: none;
}

.tsm-panel select:focus,
.tsm-search-row input:focus,
.tsm-editor input:focus {
  border-color: #8057b7;
  box-shadow: 0 0 0 3px rgba(128,87,183,.10);
}

.tsm-search-row {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}

.tsm-search-row button,
#tsm-add-button,
#tsm-save-student {
  border: 0;
  border-radius: 10px;
  background: #67439b;
  color: white;
  padding: 11px 18px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
}

.tsm-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 15px;
}

.tsm-result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin: 25px 0 12px;
}

.tsm-result-header h3 {
  font-size: 17px;
  margin: 0;
}

#tsm-result-count {
  color: #7650a8;
  font-size: 12px;
  font-weight: 700;
}

.tsm-message {
  padding: 12px 14px;
  border-radius: 10px;
  background: #f0eafa;
  color: #67439b;
  font-size: 13px;
  margin-bottom: 14px;
}

.tsm-table-wrap {
  overflow-x: auto;
  background: white;
  border: 1px solid #eee9f6;
  border-radius: 14px;
}

.tsm-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 620px;
  font-size: 13px;
}

.tsm-table th {
  background: #f1eafb;
  color: #56377f;
  text-align: left;
  padding: 14px 12px;
  white-space: nowrap;
}

.tsm-table td {
  padding: 13px 12px;
  border-top: 1px solid #f0edf4;
  vertical-align: middle;
}

.tsm-table tbody tr:hover {
  background: #faf8fd;
}

.tsm-empty {
  text-align: center;
  color: #8c8499;
  padding: 28px !important;
}

.tsm-editor {
  margin-top: 20px;
  padding: 20px;
  background: white;
  border: 1px solid #e8def4;
  border-radius: 16px;
}

.tsm-editor.hidden {
  display: none !important;
}

.tsm-editor h3 {
  margin: 0 0 18px;
  font-size: 17px;
}

.tsm-editor input {
  margin-bottom: 14px;
}

.tsm-editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 5px;
}

#tsm-cancel-edit {
  border: 1px solid #e2d9ef;
  background: white;
  color: #62418e;
  padding: 11px 18px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}

#tsm-editor-message {
  font-size: 12px;
  margin-bottom: 0;
}

@media (max-width: 600px) {
  #teacher-student-management {
    padding: 16px 12px;
  }

  .tsm-form-grid {
    grid-template-columns: 1fr;
  }

  .tsm-search-row {
    flex-direction: column;
  }

  .tsm-search-row button {
    min-height: 42px;
  }

  .tsm-actions {
    justify-content: stretch;
  }

  #tsm-add-button {
    width: 100%;
  }

  .tsm-editor-actions {
    flex-direction: column-reverse;
  }

  .tsm-editor-actions button {
    width: 100%;
    min-height: 42px;
  }
}

/* END TEACHER STUDENT MANAGEMENT CSS */


/* การ์ดเข้าสู่ระบบครูบนหน้าแรกนักเรียน */
.teacher-login-card {
  width: min(90%, 380px);
  margin: 35px auto;
  padding: 28px 24px;
  text-align: center;
  background: #fff;
  border: 1px solid #eee7f7;
  border-radius: 22px;
  box-shadow: 0 10px 30px rgba(90, 60, 130, .10);
}

.teacher-login-icon {
  width: 65px;
  height: 65px;
  margin: 0 auto 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8054ad;
  background: #f3edfa;
  border-radius: 20px;
}

.teacher-login-icon svg {
  width: 34px;
  height: 34px;
}

.teacher-login-card h3 {
  margin: 0 0 8px;
  color: #352448;
  font-size: 21px;
  font-weight: 700;
}

.teacher-login-card p {
  margin: 0 0 22px;
  color: #777080;
  font-size: 14px;
  line-height: 1.7;
}

.teacher-login-open {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: none;
  border-radius: 13px;
  background: #8054ad;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: .2s ease;
}

/* ปุ่มติดต่อครูแบบลอยติดหน้าจอ */
#contact-teacher {
  position: fixed !important;
  right: 20px !important;
  bottom: 22px !important;
  top: auto !important;
  left: auto !important;

  z-index: 999999 !important;

  display: flex !important;
  align-items: center;
  justify-content: center;
  gap: 9px;

  width: auto;
  min-height: 50px;
  padding: 13px 21px;

  background: #06c755;
  color: #ffffff;
  border-radius: 50px;

  font-size: 15px;
  font-weight: 600;
  text-decoration: none;

  box-shadow: 0 5px 18px rgba(0, 0, 0, 0.22);
  cursor: pointer;
}

#contact-teacher svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

#contact-teacher:hover {
  background: #05b34c;
}

@media (max-width: 640px) {
  #contact-teacher {
    right: 14px !important;
    bottom: 16px !important;
    padding: 12px 17px;
  }
}

/* ซ่อนเฉพาะตอนอยู่หน้าแดชบอร์ดครู */
body.teacher-mode #contact-teacher {
  display: none !important;
}

#contact-teacher:hover {
  background: #05b34c;
  transform: translateY(-3px);
}

@media (max-width: 640px) {
  #contact-teacher {
    right: 14px !important;
    bottom: 16px !important;
    padding: 12px 17px;
  }
}


/* ==========================================
   TEACHER JOB TABLE - STICKY STUDENT COLUMNS
========================================== */

/* พื้นที่เลื่อนตารางแนวนอน */
.teacher-jobs-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto !important;
  overflow-y: auto;
  position: relative;
  isolation: isolate;
  -webkit-overflow-scrolling: touch;
}

/* ตาราง */
.teacher-jobs-table {
  border-collapse: separate !important;
  border-spacing: 0 !important;
  table-layout: fixed;
  width: max-content;
  min-width: 100%;
}

/* ช่องข้อมูลทั่วไป */
.teacher-jobs-table th,
.teacher-jobs-table td {
  box-sizing: border-box;
  border: 1px solid #e5e7eb;
  padding: 5px 4px !important;
  text-align: center;
  vertical-align: middle;
}

/* ความกว้างคอลัมน์นักเรียน */
.teacher-jobs-table th:nth-child(1),
.teacher-jobs-table td:nth-child(1) {
  width: 52px;
  min-width: 52px;
  max-width: 52px;
}

.teacher-jobs-table th:nth-child(2),
.teacher-jobs-table td:nth-child(2) {
  width: 110px;
  min-width: 110px;
  max-width: 110px;
}

.teacher-jobs-table th:nth-child(3),
.teacher-jobs-table td:nth-child(3) {
  width: 190px;
  min-width: 190px;
  max-width: 190px;
}

.teacher-jobs-table th:nth-child(4),
.teacher-jobs-table td:nth-child(4) {
  width: 80px;
  min-width: 80px;
  max-width: 80px;
}

/* หัวตารางฝั่งนักเรียน */

/* หัวตาราง: คงตัวหนา */
.teacher-jobs-table thead th {
  font-weight: 700 !important;
}

/* ข้อมูลนักเรียนและข้อมูลการส่งงาน: ตัวปกติ */
.teacher-jobs-table tbody td {
  font-weight: 400 !important;
}

/* ข้อความในปุ่มเลือกสถานะ: ตัวปกติ */
.teacher-jobs-table .teacher-work-status {
  font-weight: 400 !important;
}

/* ชื่อและชื่อเล่นไม่ขึ้นบรรทัดใหม่ */
.teacher-jobs-table td.teacher-sticky-2,
.teacher-jobs-table td.teacher-sticky-3 {
  white-space: nowrap !important;
}

/* หัวข้องาน */
.teacher-jobs-table .teacher-work-header {
  width: 130px;
  min-width: 130px;
  max-width: 130px;
  height: 155px;
  padding: 4px !important;
  position: relative;
  overflow: visible;
  background: #f3f0ff;
  text-align: center;
  vertical-align: middle;
  white-space: nowrap;
}

/* หมุนข้อความทวนเข็มนาฬิกา 90 องศา */
.teacher-jobs-table .teacher-work-header > span {
  position: absolute;
  top: 50%;
  left: 50%;
  display: inline-block;
  white-space: nowrap;
  transform: translate(-50%, -50%) rotate(-90deg);
  transform-origin: center center;
}

/* ช่องสถานะงาน */
.teacher-jobs-table .teacher-work-cell {
  width: 130px;
  min-width: 130px;
  max-width: 130px;
  padding: 3px !important;
}

/* ปุ่มเลือกสถานะ */
.teacher-jobs-table .teacher-work-status {
  display: block;
  width: 100%;
  min-width: 0 !important;
  max-width: 100%;
  padding: 4px 1px !important;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
  font-size: 15px !important;
  line-height: 1.3;
  cursor: pointer;
}


/* แสดงแถวสลับสี */
.teacher-jobs-table tbody tr:nth-child(even) td {
  background-color: #fafafa;
}

.teacher-jobs-table tbody tr:nth-child(even) td.teacher-sticky-col {
  background-color: #f8f7fc !important;
}

/* มือถือ */
@media (max-width: 640px) {
  .teacher-jobs-scroll {
    overflow-x: auto !important;
  }

  .teacher-jobs-table .teacher-work-header {
    height: 140px;
  }

  .teacher-jobs-table .teacher-work-status {
    font-size: 15px !important;
  }
}

.teacher-jobs-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: scroll !important;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: auto;
  scrollbar-color: #9ca3af #f3f4f6;
}

.teacher-jobs-scroll::-webkit-scrollbar {
  height: 9px;
}

.teacher-jobs-scroll::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 10px;
}

.teacher-jobs-scroll::-webkit-scrollbar-thumb {
  background: #9ca3af;
  border-radius: 10px;
}

/* ==========================================
   TEACHER DASHBOARD - FONT WEIGHT
   ปรับขนาดและความหนาตัวอักษร
========================================== */

/* ข้อความทั่วไป */
#teacher-dashboard p,
#teacher-dashboard small,
#teacher-dashboard span,
#teacher-dashboard label {
  font-weight: 400;
}

/* หัวข้อสถิติ เช่น งานทั้งหมด ส่งแล้ว ยังไม่ส่ง */
.teacher-stat-card span,
.teacher-stat-card small {
  font-size: 12px;
  font-weight: 400 !important;
}

/* ตัวเลขสถิติ: ตัวหนา แต่ลดขนาด */
.teacher-stat-card strong {
  font-size: 30px !important;
  font-weight: 700 !important;
}

/* ชื่อเมนูและชื่องาน */
.teacher-menu-card strong,
#teacher-page-content strong {
  font-weight: 700 !important;
}

/* ชื่อห้องและชื่อวิชา รวมถึงหัวข้อย่อย */
#teacher-page-content h2,
#teacher-page-content h3,
#teacher-page-content h4 {
  font-weight: 700 !important;
}

/* คำอธิบายใต้ชื่อเมนู */
.teacher-menu-card small {
  font-weight: 400 !important;
}

/* ข้อความปุ่มทั่วไป */
.teacher-bottom-actions button {
  font-weight: 500;
}

/* คงความหนาเฉพาะหัวข้อหลัก */
.teacher-header h1,
.teacher-welcome h2,
.teacher-section-title {
  font-weight: 700 !important;
}

/* ==========================================
   หน้าครู: จัดตัวหนังสือ
   ========================================== */
#teacher-dashboard,
#teacher-dashboard button,
#teacher-dashboard input,
#teacher-dashboard select {
  font-family: 'AppFont', sans-serif;
}
#teacher-dashboard { line-height: 1.55; }

/* ตัวปกติเป็นค่าเริ่มต้น */
#teacher-dashboard p,
#teacher-dashboard span,
#teacher-dashboard button,
#teacher-dashboard select,
#teacher-dashboard input,
#teacher-dashboard td { font-weight: 400 !important; }

/* หัวข้อสำคัญเป็นตัวหนา */
#teacher-dashboard h1,
#teacher-dashboard h2,
#teacher-dashboard h3,
#teacher-dashboard h4,
#teacher-dashboard th,
#teacher-dashboard .teacher-room-button span.text-lg,
#teacher-dashboard #teacher-management-menu span.text-lg { font-weight: 600 !important; }

#teacher-dashboard h1 { font-size: clamp(21px, 5vw, 26px); line-height: 1.35; }
#teacher-dashboard h2 { font-size: 18px; line-height: 1.4; }
#teacher-dashboard h3 { font-size: 16px; }
#teacher-dashboard h4 { font-size: 15px; }

/* ตัวเลขสถิติงานเป็นตัวหนา */
#teacher-dashboard p[id^="teacher-overview-"] {
  font-weight: 700 !important;
  font-size: clamp(26px, 6vw, 32px);
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

/* ==========================================
   ใช้ฟอนต์ AppFont เหมือนกันทั้งระบบ
   ========================================== */
html, body, body *,
body input::placeholder {
  font-family: 'AppFont', sans-serif !important;
}

/* ==========================================
   หน้าครู: การ์ดสถิติ การ์ดงาน และตาราง
   ========================================== */
/* การ์ดสถิติเล็กลง */
#teacher-dashboard div:has(> p[id^="teacher-overview-"]) { padding: 10px 14px !important; border-radius: 12px; }
#teacher-dashboard div:has(> p[id^="teacher-overview-"]) p { margin-top: 2px; }
#teacher-dashboard div:has(> p[id^="teacher-overview-"]) p:not([id]) { font-size: 12px; }
#teacher-dashboard p[id^="teacher-overview-"] { font-size: 22px; }

/* ชื่องานในการ์ดเลือกงานเป็นตัวหนา */
#teacher-dashboard .teacher-work-card span:last-child {
  font-weight: 700 !important;
  font-size: 16px;
  color: #172033;
}

/* หัวตารางเล็กลง */
#teacher-dashboard .teacher-jobs-table thead th,
#teacher-dashboard .teacher-scores-table thead th {
  height: auto !important;
  min-height: 0 !important;
  padding: 6px 4px !important;
  font-size: 12px !important;
  line-height: 1.3 !important;
  vertical-align: middle;
}
#teacher-dashboard .teacher-jobs-table thead tr { height: auto !important; }

/* รายชื่อชิดซ้าย */
#teacher-dashboard .teacher-jobs-table tbody td:nth-child(3),
#teacher-dashboard .teacher-scores-table tbody td:nth-child(3) {
  text-align: left !important;
  padding-left: 10px !important;
  white-space: nowrap;
}

#teacher-dashboard .teacher-jobs-table th.teacher-work-header { white-space: normal !important; }

/* ตารางคะแนนใช้รูปแบบเดียวกับตารางงาน */
#teacher-dashboard .teacher-scores-table th:nth-child(n+5),
#teacher-dashboard .teacher-scores-table td:nth-child(n+5) {
  width: 130px; min-width: 130px; max-width: 130px;
  text-align: center; white-space: normal;
}
#teacher-dashboard .teacher-scores-table th { background: #f3f0ff; text-align: center; }
#teacher-dashboard .teacher-scores-table tbody td:not(:nth-child(3)) { text-align: center; }
#teacher-dashboard .teacher-scores-table input { width: 100%; padding: 4px 6px; text-align: center; }

/* ช่องที่กำลังเลือก และกำลังบันทึก */
#teacher-dashboard .teacher-jobs-table select:focus,
#teacher-dashboard .teacher-jobs-table input:focus { outline: 3px solid #7c3aed; outline-offset: -1px; }
#teacher-dashboard .teacher-saving { box-shadow: inset 0 -3px 0 #f59e0b; }

/* ตั้งสถานะทั้งห้องที่หัวตาราง */
#teacher-dashboard .teacher-bulk-status {
  display: block; width: 100%; margin-top: 6px; padding: 3px 2px;
  border: 1px solid #c4b5fd; border-radius: 6px; background: #fff;
  font-size: 12px; cursor: pointer;
}

/* ปุ่มลบ */
#teacher-dashboard .teacher-delete-button {
  display: inline-block; margin-top: 6px; padding: 2px 10px;
  border: 1px solid #fca5a5; border-radius: 6px; background: #fff;
  color: #b91c1c; font-size: 12px; cursor: pointer;
}
#teacher-dashboard .teacher-delete-button.hidden { display: none; }

/* ประกาศและป๊อปอัป */
#teacher-dashboard .teacher-message-box {
  margin-bottom: 16px; padding: 14px; border: 1px solid #ede9fe; border-radius: 12px;
}
#teacher-dashboard .teacher-message-box label { display: block; margin-top: 8px; font-size: 13px; }
#teacher-dashboard #teacher-messages-view input,
#teacher-dashboard #teacher-messages-view textarea {
  box-sizing: border-box; width: 100%; margin-top: 4px; padding: 7px 10px;
  border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;
}
#teacher-dashboard .teacher-message-box button {
  margin-top: 8px; padding: 6px 14px; border-radius: 8px;
  background: #7c3aed; color: #fff; font-size: 13px; cursor: pointer;
}
#teacher-dashboard .teacher-message-table { width: 100%; min-width: 640px; border-collapse: collapse; }
#teacher-dashboard .teacher-message-table th,
#teacher-dashboard .teacher-message-table td {
  padding: 5px 8px; border: 1px solid #e5e7eb; text-align: left; font-size: 13px;
}
#teacher-dashboard .teacher-message-table th { background: #f3f0ff; }
#teacher-dashboard .teacher-message-table td:nth-child(n+3) { width: 34%; }
#teacher-dashboard button:disabled { opacity: .5; cursor: wait; }

/* หัวตารางบรรทัดเดียว ไม่ตัดคำ */
#teacher-dashboard .teacher-jobs-table { table-layout: auto !important; }
#teacher-dashboard .teacher-jobs-table thead th,
#teacher-dashboard .teacher-message-table th { white-space: nowrap !important; }
#teacher-dashboard .teacher-jobs-table th:nth-child(n+5),
#teacher-dashboard .teacher-jobs-table td:nth-child(n+5) {
  width: auto !important; max-width: none !important; min-width: 130px !important;
}
#teacher-dashboard .teacher-jobs-table thead th { padding-left: 10px !important; padding-right: 10px !important; }

/* ปุ่มลบอยู่บรรทัดที่สอง */
#teacher-dashboard .teacher-scores-table th .teacher-delete-button {
  display: block; margin: 4px auto 0;
}

/* ไอคอนการ์ดเมนู */
#teacher-dashboard .teacher-card-icon {
  display: flex; align-items: center; height: 36px; font-size: 26px; line-height: 1;
}
#teacher-dashboard span.teacher-card-icon { font-weight: 700 !important; }

/* ค้นหา/กรองในตารางงาน */
#teacher-dashboard .teacher-filter-bar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-bottom: 10px;
}
#teacher-dashboard .teacher-filter-bar input[type="search"] {
  flex: 1 1 220px; max-width: 320px; padding: 7px 12px; border: 1px solid #d1d5db; border-radius: 10px; font-size: 14px;
}
#teacher-dashboard .teacher-filter-bar label { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; cursor: pointer; }
#teacher-dashboard .teacher-filter-bar #teacher-job-filter-count { font-size: 13px; color: #6b6685; }

/* ส่งออกรายงาน */
#teacher-dashboard .teacher-export-bar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-top: 18px; padding-top: 14px; border-top: 1px dashed #e6e1f5; font-size: 14px;
}
#teacher-dashboard .teacher-export-bar button {
  padding: 6px 14px; border: 1px solid #c4b5fd; border-radius: 10px; background: #fff; color: #5b3fd6; cursor: pointer;
}
#teacher-dashboard .teacher-export-bar button:hover { background: #f1edff; }

/* แถบย้อนกลับ */
#teacher-undo-bar {
  position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 1000000;
  display: flex; align-items: center; gap: 12px; max-width: calc(100% - 32px);
  padding: 10px 16px; border-radius: 14px; background: #221b3a; color: #fff;
  box-shadow: 0 10px 30px rgba(34,27,58,.35); font-size: 14px;
}
#teacher-undo-bar button { padding: 4px 12px; border-radius: 8px; background: #fff; color: #432ba8; cursor: pointer; }
#teacher-undo-bar button[aria-label] { background: transparent; color: #fff; padding: 0 6px; font-size: 18px; }
#teacher-undo-bar button:disabled { opacity: .6; cursor: wait; }

/* ===== batch 6: pending count, due date, tools, dialog, score chart ===== */
.teacher-card-pending { display:block; margin-top:.5rem; font-size:.8rem; font-weight:700; color:#b91c1c; }
.teacher-card-pending.is-done { color:#15803d; }
.teacher-card-due { display:block; margin-top:.15rem; font-size:.75rem; color:#6b7280; }
.teacher-card-due:empty { display:none; }
.teacher-card-due.is-overdue { color:#b91c1c; font-weight:700; }

.teacher-work-tools { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; margin:0 0 .75rem; }
.teacher-work-tools.hidden { display:none; }
.teacher-tool-field { display:inline-flex; align-items:center; gap:.4rem; font-size:.85rem; color:#374151; }
.teacher-tool-field input[type=date] { padding:.3rem .5rem; border:1px solid #d1d5db; border-radius:.5rem; font:inherit; }
.teacher-tool-button { padding:.4rem .8rem; border:1px solid #c4b5fd; border-radius:.5rem; background:#fff; color:#5b3fd6; font:inherit; font-size:.85rem; cursor:pointer; }
.teacher-tool-button:hover { background:#f5f3ff; }
.teacher-tool-button.is-primary { background:#5b3fd6; color:#fff; border-color:#5b3fd6; }
.teacher-tool-button:disabled { opacity:.6; cursor:wait; }

.teacher-head-actions { display:flex; justify-content:center; gap:.35rem; margin-top:.25rem; white-space:nowrap; }
.teacher-rename-button { padding:.1rem .45rem; border:1px solid #c4b5fd; border-radius:.4rem; background:#fff; color:#5b3fd6; font:inherit; font-size:.7rem; cursor:pointer; }

.teacher-dialog { width:min(30rem, calc(100vw - 2rem)); border:0; border-radius:1rem; padding:1.25rem; box-shadow:0 20px 50px rgba(0,0,0,.3); }
.teacher-dialog::backdrop { background:rgba(17,24,39,.5); }
.teacher-dialog h3 { margin:0 0 .25rem; font-size:1.1rem; font-weight:700; color:#432ba8; }
.teacher-dialog-hint { margin:0 0 .75rem; font-size:.8rem; color:#6b7280; }
.teacher-dialog label { display:block; margin-top:.6rem; font-size:.82rem; color:#374151; }
.teacher-dialog input, .teacher-dialog textarea { display:block; width:100%; margin-top:.2rem; padding:.4rem .6rem; border:1px solid #d1d5db; border-radius:.5rem; font:inherit; box-sizing:border-box; }
#new-room-message { min-height:1.2em; margin:.5rem 0 0; font-size:.82rem; color:#b91c1c; }
.teacher-dialog-actions { display:flex; justify-content:flex-end; gap:.5rem; margin-top:.5rem; }

.assignment-due { margin-top:.35rem; font-size:.75rem; color:#6b7280; }
.assignment-due.is-overdue { color:#b91c1c; font-weight:700; }

.score-compare { margin-top:.75rem; display:grid; gap:.35rem; }
.score-compare-row { display:grid; grid-template-columns:5.5rem 1fr 3rem; align-items:center; gap:.5rem; font-size:.75rem; color:#4b5563; }
.score-compare-track { display:block; height:.6rem; background:#e5e7eb; border-radius:999px; overflow:hidden; }
.score-compare-bar { display:block; height:100%; border-radius:999px; }
.score-compare-bar.is-mine { background:#5b3fd6; }
.score-compare-bar.is-avg { background:#9ca3af; }
.score-compare-value { text-align:right; font-weight:700; color:#374151; }
.score-compare-note { margin:.15rem 0 0; font-size:.75rem; color:#6b7280; }

/* ปุ่มลบห้อง: แสดงเฉพาะหน้าเลือกประเภทข้อมูล */
#teacher-room-detail[data-view]:not([data-view="menu"]) #teacher-delete-room { display: none !important; }

/* ===== batch 7 ===== */
.teacher-room-groups { display:grid; gap:1.5rem; }
.teacher-room-group-title { display:flex; align-items:center; justify-content:space-between; margin:0 0 .6rem; padding:.45rem .8rem; border-radius:.75rem; background:#f1edff; color:#432ba8; font-size:1rem; font-weight:700; }
.teacher-room-group-title span { font-size:.8rem; font-weight:400; color:#6b5bb5; }

.teacher-analytics { margin-top:1.5rem; }
.analytics-heading { margin:0 0 .6rem; font-size:1rem; font-weight:700; color:#1f2937; }
.analytics-block { margin-bottom:.6rem; border:1px solid #e9e3ff; border-radius:.9rem; background:#fff; overflow:hidden; }
.analytics-block > summary { display:flex; flex-wrap:wrap; align-items:baseline; gap:.5rem; padding:.7rem 1rem; cursor:pointer; font-size:.92rem; color:#1f2937; }
.analytics-block > summary strong { font-weight:700; }
.analytics-block[open] > summary { background:#faf8ff; border-bottom:1px solid #eee9ff; }
.analytics-note { font-size:.78rem; color:#6b7280; }
.analytics-note-block { margin:.4rem 1rem .8rem; font-size:.75rem; color:#6b7280; }
.analytics-empty { margin:.7rem 1rem; font-size:.85rem; color:#6b7280; }
.analytics-table-wrap { max-height:22rem; overflow:auto; padding:.4rem .6rem .6rem; }
.analytics-table { width:100%; border-collapse:collapse; font-size:.82rem; }
.analytics-table th { position:sticky; top:0; background:#f5f2ff; color:#432ba8; font-weight:700; text-align:left; padding:.4rem .6rem; white-space:nowrap; }
.analytics-table td { padding:.35rem .6rem; border-top:1px solid #f0edf9; color:#374151; }
.analytics-table.is-risk td:nth-last-child(2) { color:#b91c1c; font-weight:700; }
.pass-mark-input { width:6.5rem; padding:.2rem .4rem; border:1px solid #d1d5db; border-radius:.4rem; font:inherit; }

.work-rate-list { display:grid; gap:.5rem; padding:.7rem 1rem .9rem; }
.work-rate-row { display:grid; grid-template-columns:minmax(6rem,1.2fr) 2fr minmax(7rem,auto); gap:.6rem; align-items:center; font-size:.82rem; }
.work-rate-title { color:#374151; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.work-rate-track { display:block; height:.65rem; background:#eceaf5; border-radius:999px; overflow:hidden; }
.work-rate-bar { display:block; height:100%; border-radius:999px; background:#6d4fe0; }
.work-rate-bar.is-low { background:#e26d6d; }
.work-rate-value { text-align:right; color:#4b5563; font-weight:600; }
@media (max-width:560px){ .work-rate-row { grid-template-columns:1fr; gap:.2rem; } .work-rate-value { text-align:left; } }

.teacher-fieldset { margin:.6rem 0 0; padding:.5rem .75rem .6rem; border:1px solid #e5e7eb; border-radius:.6rem; }
.teacher-fieldset legend { padding:0 .35rem; font-size:.82rem; font-weight:700; color:#432ba8; }
.teacher-check-list { display:grid; gap:.25rem; max-height:11rem; overflow:auto; font-size:.85rem; }
.teacher-check-list label { margin:0; display:flex; align-items:center; gap:.4rem; }
.teacher-check-list input { width:auto; margin:0; display:inline-block; }
.teacher-dialog-message { margin:.5rem 0 0; min-height:1.2em; font-size:.8rem; color:#374151; }

/* หน้านักเรียน */
.assignment-filter { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; margin-bottom:.8rem; }
.assignment-filter-tabs { display:inline-flex; padding:.2rem; border-radius:999px; background:#efeaff; }
.assignment-filter-tabs button { padding:.3rem .9rem; border:0; border-radius:999px; background:transparent; color:#5b3fd6; font:inherit; font-size:.85rem; cursor:pointer; }
.assignment-filter-tabs button.is-active { background:#5b3fd6; color:#fff; }
.assignment-filter input[type=search] { flex:1 1 9rem; min-width:0; padding:.4rem .8rem; border:1px solid #d9d2f7; border-radius:999px; font:inherit; font-size:.85rem; background:#fff; }
.due-badge { display:inline-block; margin-left:.4rem; padding:.05rem .5rem; border-radius:999px; background:#eef2ff; color:#4338ca; font-size:.72rem; font-weight:700; }
.due-badge.is-soon { background:#fef3c7; color:#92400e; }
.due-badge.is-overdue { background:#fee2e2; color:#b91c1c; }
.assignment-history { margin-top:.25rem; font-size:.72rem; color:#6b7280; }
.progress-extra { margin-top:.6rem; font-size:.82rem; color:#4b5563; text-align:center; }
.progress-extra p { margin:.15rem 0; }
.progress-extra .is-soon { color:#92400e; font-weight:700; }
.progress-extra .is-overdue { color:#b91c1c; font-weight:700; }
.due-calendar { margin-top:.4rem; padding:1rem 1.1rem; border-radius:1rem; background:#fff; box-shadow:0 2px 8px rgba(67,43,168,.08); }
.due-calendar-title { margin:0 0 .5rem; font-size:.95rem; font-weight:700; color:#432ba8; }
.due-calendar-date { margin:.6rem 0 .15rem; font-size:.82rem; font-weight:700; color:#374151; }
.due-calendar-item { margin:.1rem 0 .1rem .6rem; font-size:.84rem; color:#374151; }
.due-calendar-item.is-done { color:#6b7280; text-decoration:line-through; }
.due-calendar-empty { margin:0; font-size:.85rem; color:#6b7280; }

/* การ์ดงานที่ถูกกรองออกต้องซ่อนจริง */
#assignment-grid > .hidden { display: none !important; }

/* ===== batch 7b: การ์ดวิชา, ตารางอ่านง่าย, การ์ดสรุปนักเรียน ===== */
.subject-card-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(15rem,1fr)); gap:1rem; }
.subject-card { display:flex; flex-direction:column; align-items:flex-start; gap:.15rem; padding:1.1rem 1.2rem; border:1px solid #e0d8ff; border-radius:1.1rem; background:#fff; text-align:left; cursor:pointer; box-shadow:0 2px 8px rgba(67,43,168,.07); transition:transform .15s, box-shadow .15s, border-color .15s; font:inherit; }
.subject-card:hover { transform:translateY(-2px); border-color:#8b6cf0; box-shadow:0 8px 22px rgba(67,43,168,.16); }
.subject-card-title { font-size:1.1rem; font-weight:700; color:#432ba8; }
.subject-card-sub { font-size:.8rem; color:#6b7280; }
.subject-card-rate { margin-top:.6rem; font-size:2rem; font-weight:700; line-height:1.1; color:#111827; }
.subject-card-rate-label { font-size:.75rem; color:#6b7280; }
.subject-card-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:.5rem; width:100%; margin-top:.8rem; padding-top:.7rem; border-top:1px dashed #e5e0f7; }
.subject-card-stat { display:flex; flex-direction:column; }
.subject-card-stat strong { font-size:.88rem; color:#1f2937; }
.subject-card-stat small { font-size:.7rem; color:#6b7280; }
.subject-card-open { align-self:flex-end; margin-top:.6rem; font-size:.82rem; font-weight:700; color:#5b3fd6; }
.analytics-back { margin:0 0 .6rem; padding:.35rem .9rem; border:1px solid #c4b5fd; border-radius:999px; background:#fff; color:#5b3fd6; font:inherit; font-size:.85rem; cursor:pointer; }
.analytics-back:hover { background:#f5f3ff; }

.analytics-table th, .analytics-table td { text-align:center; }
.analytics-table th.is-left, .analytics-table td.is-left { text-align:left; }
.analytics-table tbody tr:nth-child(even) td { background:#faf8ff; }
.analytics-table tbody tr:hover td { background:#f1edff; }
.analytics-table td { font-variant-numeric:tabular-nums; }
.analytics-table .is-worst { color:#b91c1c; font-weight:700; }
.pass-mark-input { width:5.5rem; text-align:center; }

.summary-cards { display:grid; grid-template-columns:repeat(3,1fr); gap:.6rem; margin-top:1rem; }
.summary-stat { display:flex; flex-direction:column; align-items:center; padding:.7rem .4rem; border-radius:.9rem; border:1px solid transparent; }
.summary-stat strong { font-size:1.6rem; line-height:1.1; font-weight:700; }
.summary-stat span { font-size:.82rem; font-weight:600; }
.summary-stat small { font-size:.7rem; opacity:.75; }
.summary-stat.is-done { background:#e9f9ee; border-color:#bfe8cc; color:#15803d; }
.summary-stat.is-late { background:#fef7dc; border-color:#f3e0a0; color:#a16207; }
.summary-stat.is-missing { background:#fdecec; border-color:#f5c2c2; color:#b91c1c; }

/* ===== batch 8: การ์ดหัวข้อครู ===== */
.teacher-card{background:#fff;border:1px solid #e9e1ff;border-radius:1.25rem;padding:1.25rem;margin-bottom:1.25rem;box-shadow:0 4px 18px rgba(124,58,237,.07)}
.teacher-card-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem;margin-bottom:1rem}
#teacher-analytics-card:has(#teacher-analytics:empty){display:none}
#teacher-dashboard[data-page="analytics"] #teacher-overview-card,
#teacher-dashboard[data-page="analytics"] #teacher-room-selection,
#teacher-dashboard[data-page="analytics"] #teacher-exam-entry,
#teacher-dashboard[data-page="exam"] #teacher-overview-card,
#teacher-dashboard[data-page="exam"] #teacher-analytics-card,
#teacher-dashboard[data-page="exam"] #teacher-room-selection,
#teacher-dashboard[data-page="exam"] #teacher-exam-entry,
#teacher-dashboard[data-page="exam"] #teacher-room-detail,
#teacher-dashboard[data-page="room"] #teacher-analytics-card,
#teacher-dashboard[data-page="room"] #teacher-exam-entry,
#teacher-dashboard[data-page="room"] #teacher-room-selection{display:none!important}
.teacher-exam-entry-info{display:flex;flex-wrap:wrap;gap:.5rem;font-size:.85rem;color:#6b7280}
.tex-chip{background:#f5f3ff;color:#6d28d9;border-radius:999px;padding:.2rem .75rem;font-size:.8rem}
.tex-chip.is-live{background:#dcfce7;color:#166534}.tex-chip.is-danger{background:#fee2e2;color:#b91c1c}
.teacher-tool-button.is-primary{background:#7c3aed;color:#fff;border-color:#7c3aed}
.menu-badge{display:inline-block;min-width:1.3rem;text-align:center;background:#ef4444;color:#fff;border-radius:999px;font-size:.7rem;padding:0 .35rem;margin-left:.25rem}
.menu-badge.hidden{display:none}
#online-exam-section.is-empty{display:none!important}
#online-exam-menu-item.hidden{display:none}

/* ===== ข้อสอบ: ครู ===== */
.tex-block{border:1px solid #eee7ff;border-radius:1rem;padding:1rem;margin-bottom:1rem;background:#fcfbff}
.tex-block-head{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.75rem}
.tex-block-head h3{font-weight:700;color:#374151}
.tex-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.75rem;padding:.75rem;border:1px solid #eee;border-radius:.75rem;background:#fff;margin-bottom:.5rem}
.tex-row.has-violation{border-color:#fca5a5;background:#fff5f5}
.tex-title{font-weight:600;color:#1f2937}.tex-meta{font-size:.8rem;color:#6b7280;margin-top:.15rem}
.tex-actions{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center}
.tex-btn{border:1px solid #ddd6fe;background:#fff;color:#6d28d9;border-radius:.6rem;padding:.3rem .7rem;font-size:.8rem;cursor:pointer}
.tex-btn.is-primary{background:#7c3aed;color:#fff;border-color:#7c3aed}.tex-btn.is-danger{color:#b91c1c;border-color:#fecaca}
.tex-empty{color:#9ca3af;font-size:.9rem;padding:.5rem}
.tex-badge{display:inline-block;border-radius:999px;padding:.1rem .6rem;font-size:.72rem;background:#f3f4f6;color:#4b5563}
.tex-badge.is-open,.tex-badge.is-live{background:#dbeafe;color:#1d4ed8}.tex-badge.is-done{background:#dcfce7;color:#166534}.tex-badge.is-danger{background:#fee2e2;color:#b91c1c}
.tex-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.75rem;margin-bottom:1rem}
.tex-field{display:flex;flex-direction:column;gap:.25rem;font-size:.8rem;color:#4b5563}
.tex-field input,.tex-q textarea,.tex-choice input[type=text],.tex-import textarea,.tex-points input{border:1px solid #d8d0f5;border-radius:.6rem;padding:.45rem .6rem;font:inherit;font-size:.9rem;width:100%}
.tex-q{border:1px solid #e5defa;border-radius:.9rem;padding:.8rem;margin-bottom:.7rem;background:#fff}
.tex-q-head{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-bottom:.5rem}
.tex-q-tools{margin-left:auto;display:flex;gap:.3rem}
.tex-points{font-size:.8rem;color:#4b5563;display:inline-flex;align-items:center;gap:.3rem}.tex-points input{width:5rem}
.tex-choice{display:flex;align-items:center;gap:.4rem;margin-top:.35rem}.tex-letter{font-weight:600;color:#7c3aed;width:1.2rem}
.tex-hint{font-size:.78rem;color:#9ca3af;margin-top:.4rem;white-space:pre-wrap}
.tex-add-row,.tex-foot{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.75rem 0}.tex-foot{justify-content:flex-end}
.tex-summary{margin-left:auto;font-size:.85rem;color:#6b7280}
.tex-import{border:1px dashed #c4b5fd;border-radius:.8rem;padding:.7rem;margin-top:.5rem}.tex-import summary{cursor:pointer;color:#6d28d9;font-weight:600}
.tex-chips{display:flex;flex-wrap:wrap;gap:.6rem;margin-bottom:.5rem}
.tex-stat{background:#f5f3ff;border-radius:.8rem;padding:.5rem 1rem;text-align:center;min-width:5.5rem}.tex-stat strong{display:block;font-size:1.4rem;color:#6d28d9}.tex-stat span{font-size:.75rem;color:#6b7280}
.tex-stat.is-live{background:#dbeafe}.tex-stat.is-done{background:#dcfce7}.tex-stat.is-danger{background:#fee2e2}.tex-stat.is-danger strong{color:#b91c1c}
.tex-live{font-size:.78rem;color:#16a34a;margin-bottom:.5rem}
.tex-table-wrap{overflow-x:auto}.tex-table{width:100%;border-collapse:collapse;font-size:.85rem}
.tex-table th{background:#f5f3ff;color:#5b21b6;text-align:left;padding:.5rem;white-space:nowrap}.tex-table td{padding:.5rem;border-bottom:1px solid #f0ecfb;vertical-align:middle}
.tex-table tr.is-violation{background:#fff1f1}.tex-viol{color:#b91c1c;font-weight:700}.tex-last{font-size:.75rem;color:#6b7280;max-width:14rem}.tex-total{font-weight:600}
.tex-room-group{margin-bottom:.6rem}.tex-room-subject{font-weight:600;color:#5b21b6;margin-bottom:.3rem}
.tex-room-grid{display:flex;flex-wrap:wrap;gap:.4rem}.tex-room-check{display:inline-flex;gap:.3rem;align-items:center;border:1px solid #ddd6fe;border-radius:.6rem;padding:.3rem .6rem;font-size:.85rem}
.tex-assign,.tex-grade{max-width:640px;max-height:88vh;overflow:auto;text-align:left}
.tex-written{background:#f9fafb;border:1px solid #e5e7eb;border-radius:.6rem;padding:.6rem;white-space:pre-wrap;margin:.4rem 0;font-size:.9rem}
.tex-ans{font-size:.85rem;margin-top:.3rem}.tex-ans.is-right{color:#166534}.tex-ans.is-wrong{color:#b91c1c}.tex-ans.is-key{color:#6d28d9}.tex-q-text{white-space:pre-wrap}

/* ===== ข้อสอบ: นักเรียน ===== */
.oe-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem;padding:.7rem;border:1px solid #eee7ff;border-radius:.8rem;margin-bottom:.5rem}
.oe-title{font-weight:600;color:#1f2937}.oe-meta{font-size:.8rem;color:#6b7280}.oe-right{display:flex;gap:.5rem;align-items:center}
.oe-badge{border-radius:999px;padding:.15rem .7rem;font-size:.75rem;background:#f3f4f6;color:#4b5563}.oe-badge.is-open{background:#fef3c7;color:#92400e}.oe-badge.is-running{background:#dbeafe;color:#1d4ed8}.oe-badge.is-done{background:#dcfce7;color:#166534}
.oe-start,.oe-btn-primary{background:#7c3aed;color:#fff;border:0;border-radius:.8rem;padding:.55rem 1.2rem;font:inherit;font-weight:600;cursor:pointer}
.oe-btn-secondary{background:#fff;color:#6d28d9;border:1px solid #ddd6fe;border-radius:.8rem;padding:.55rem 1.2rem;font:inherit;cursor:pointer}
.oe-btn-primary:disabled,.oe-btn-secondary:disabled{opacity:.6}
.oe-overlay{position:fixed;inset:0;z-index:9000;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:1rem}
.oe-overlay-top{z-index:10020}
.oe-dialog{background:#fff;border-radius:1.25rem;padding:1.5rem;max-width:420px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.oe-dialog-small{max-width:340px}.oe-dialog-icon{font-size:2.5rem}.oe-dialog-title{font-size:1.15rem;font-weight:700;color:#374151}
.oe-dialog-exam{font-weight:600;color:#6d28d9;margin:.3rem 0}.oe-dialog-meta{font-size:.85rem;color:#6b7280}
.oe-rules{text-align:left;font-size:.82rem;color:#4b5563;margin:.8rem 0;padding-left:1.2rem;list-style:disc}
.oe-code-label{display:block;text-align:left;font-size:.8rem;color:#4b5563;margin:.5rem 0}.oe-code-input{display:block;width:100%;border:1px solid #d8d0f5;border-radius:.6rem;padding:.5rem;margin-top:.2rem}
.oe-dialog-msg{color:#b91c1c;font-size:.85rem;min-height:1.2rem}.oe-dialog-actions{display:flex;justify-content:center;gap:.6rem;margin-top:.8rem}
body.exam-active{overflow:hidden}
.ex-page{position:fixed;inset:0;z-index:10000;background:#f5f3ff;overflow:auto;-webkit-user-select:none;user-select:none}
.ex-page textarea{-webkit-user-select:text;user-select:text}
.ex-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:.75rem;background:#fff;padding:.7rem 1rem;box-shadow:0 2px 10px rgba(0,0,0,.08)}
.ex-bar-title{flex:1;display:flex;flex-direction:column;min-width:0}.ex-bar-title strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ex-viol{font-size:.75rem;color:#6b7280}.ex-viol.is-danger{color:#b91c1c;font-weight:600}
.ex-timer{font-variant-numeric:tabular-nums;font-size:1.3rem;font-weight:700;color:#6d28d9}.ex-timer.is-low{color:#dc2626}
.ex-submit{background:#16a34a;color:#fff;border:0;border-radius:.7rem;padding:.5rem 1rem;font:inherit;font-weight:600;cursor:pointer}.ex-submit:disabled{opacity:.6}
.ex-submit-big{padding:.8rem 2rem;font-size:1.05rem}
.ex-progress{height:4px;background:#ddd6fe;position:sticky;top:3.6rem;z-index:2}.ex-progress-fill{height:100%;background:#7c3aed;transition:width .3s}
.ex-body{max-width:760px;margin:0 auto;padding:1rem}
.ex-q{background:#fff;border-radius:1rem;padding:1rem;margin-bottom:.9rem;box-shadow:0 2px 10px rgba(124,58,237,.08)}
.ex-q-head{display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem;font-size:.8rem}.ex-q-no{font-weight:700;color:#6d28d9}.ex-q-type{background:#f5f3ff;color:#6d28d9;border-radius:999px;padding:0 .6rem}.ex-q-points{margin-left:auto;color:#6b7280}
.ex-q-text{white-space:pre-wrap;font-size:1rem;color:#1f2937;margin-bottom:.7rem}
.ex-choice{display:flex;align-items:center;gap:.6rem;border:1.5px solid #e5defa;border-radius:.8rem;padding:.65rem .8rem;margin-bottom:.4rem;cursor:pointer}
.ex-choice.is-picked{border-color:#7c3aed;background:#f5f3ff}.ex-choice input{accent-color:#7c3aed;width:1.1rem;height:1.1rem}.ex-choice-letter{font-weight:700;color:#7c3aed}
.ex-text{width:100%;border:1.5px solid #e5defa;border-radius:.8rem;padding:.7rem;font:inherit}
.ex-foot{text-align:center;padding:1rem 1rem 3rem}
.ex-cover{position:absolute;inset:0;z-index:5;background:#1e143c;display:flex;align-items:center;justify-content:center;padding:1rem;position:fixed}
.ex-cover.hidden{display:none}.ex-cover-box{background:#fff;border-radius:1.25rem;padding:1.5rem;max-width:400px;text-align:center}.ex-cover-icon{font-size:2.5rem}.ex-cover-msg{margin:.6rem 0 1rem;color:#4b5563;font-size:.9rem}
.ex-end{max-width:420px;margin:20vh auto;background:#fff;border-radius:1.25rem;padding:2rem;text-align:center}.ex-end-icon{font-size:3rem}.ex-end h2{font-weight:700;margin:.5rem 0}.ex-end p{color:#6b7280;margin-bottom:1rem}
#exam-toast-box{position:fixed;top:1rem;right:1rem;z-index:10050;display:flex;flex-direction:column;gap:.5rem;max-width:min(92vw,360px)}
.exam-toast{background:#1f2937;color:#fff;border-radius:.8rem;padding:.6rem .9rem;font-size:.85rem;box-shadow:0 6px 20px rgba(0,0,0,.25);transition:opacity .4s}.exam-toast.warn{background:#b91c1c}.exam-toast.is-out{opacity:0}

.tex-table{table-layout:auto}.tex-table td,.tex-table th{text-align:left;vertical-align:middle}
.tex-table td.tex-name{white-space:nowrap}.tex-act-cell{white-space:nowrap}.tex-act-cell .tex-actions{flex-wrap:nowrap}
.tex-table tbody tr{height:3.2rem}.tex-table th:nth-child(1),.tex-table td:nth-child(1){width:3.5rem}
.tex-table th:nth-child(n+4):nth-child(-n+4),.tex-table td:nth-child(4){text-align:center}

/* หัวตารางคะแนน: ชื่ออยู่กลาง, นักเรียนเห็น/ไม่เห็นอยู่ใต้ชื่อ, ลบซ้าย แก้ชื่อขวา */
#teacher-dashboard .teacher-scores-table .teacher-head-actions { flex-direction: column; align-items: center; gap: .4rem; }
#teacher-dashboard .teacher-scores-table .teacher-head-row { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: .5rem; }

.teacher-delta-badge { margin-left:.35rem; font-size:.75rem; font-weight:700; }
.teacher-delta-badge.is-plus { color:#15803d; }
.teacher-delta-badge.is-minus { color:#b91c1c; }

/* ===== การ์ดหัวข้อคะแนน + ประวัติการเข้าดู ===== */
@keyframes teacherColFlash { 0%,100% { box-shadow: inset 0 0 0 0 #7c3aed; } 30% { box-shadow: inset 0 0 0 3px #7c3aed; background: #e9e0ff; } }
.teacher-col-flash { animation: teacherColFlash 1.5s ease; }
#teacher-dashboard .teacher-scores-table { border-radius: 14px; overflow: hidden; }
#teacher-viewlog-card .teacher-viewlog-table th { background: #f1edff; padding: 8px 10px; font-weight: 600; white-space: nowrap; }
#teacher-viewlog-card .teacher-viewlog-table td { padding: 7px 10px; border-top: 1px solid #eee9fb; }
#teacher-viewlog-card .teacher-viewlog-table tr.is-never td { color: #9ca3af; }
#teacher-viewlog-card .teacher-viewlog-detail td { background: #faf8ff; font-size: 12px; color: #4b5563; }

/* ---- ส่งข้อความถึงคนค้างงาน (หน้าครู) ---- */
.wg-bulk textarea { width:100%; }

/* ---- ระบบสอบ: สถานะการบันทึก และส่งคะแนนเข้าตาราง ---- */
.ex-save { font-size:.75rem; font-weight:600; color:#15803d; }
.ex-save.is-pending { color:#92400e; }
.ex-save.is-error { color:#b91c1c; }
.tex-push-controls { display:flex; flex-direction:column; gap:.5rem; margin:.6rem 0; text-align:left; }
.tex-push-controls select, .tex-push-controls input[type=text] { width:100%; padding:.45rem .6rem; border:1px solid #d1d5db; border-radius:.5rem; font:inherit; }

/* ปฏิทินกำหนดส่งรายเดือน */
.dcal-head { display:flex; align-items:center; justify-content:space-between; margin:.2rem 0 .5rem; color:#432ba8; }
.dcal-head button { width:2rem; height:2rem; border-radius:999px; border:1px solid #ddd6fe; background:#fff; color:#5b3fd6; font-size:1.2rem; line-height:1; }
.dcal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:3px; }
.dcal-dow { text-align:center; font-size:.72rem; color:#6b7280; padding:2px 0; }
.dcal-day { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; gap:2px; min-height:3rem; padding:4px 0; border-radius:10px; border:1px solid transparent; background:#fafafa; font:inherit; font-size:.85rem; color:#374151; cursor:pointer; }
.dcal-day:hover { background:#efeaff; }
.dcal-day.in-range { background:#f3efff; }
.dcal-day.is-today { border-color:#7c3aed; font-weight:700; }
.dcal-day.is-selected { background:#7c3aed; color:#fff; }
/* +จำนวนงาน: สีอ่อนพื้นจาง ตัวหนังสือสีเข้ม ไม่ตัวหนา อ่านง่ายแม้อยู่บนวันที่ถูกเลือก */
.dcal-day em, .dcal-legend em { padding:0 7px; border-radius:999px; font-style:normal; font-size:.7rem; font-weight:400; line-height:1.5; color:#5b21b6; background:#ede9fe; border:1px solid #c4b5fd; }
.dcal-day em.is-over, .dcal-legend em.is-over { color:#991b1b; background:#fee2e2; border-color:#fca5a5; }
.dcal-day em.is-soon, .dcal-legend em.is-soon { color:#92400e; background:#fef3c7; border-color:#fcd34d; }
.dcal-day em.is-ok, .dcal-legend em.is-ok { color:#166534; background:#dcfce7; border-color:#86efac; }
/* จุด = วันที่ครูเช็คงาน */
.dcal-dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:#0ea5e9; font-style:normal; }
.dcal-day .dcal-dot { margin-top:1px; }
.dcal-day.is-selected .dcal-dot { background:#fff; }
.dcal-legend { display:flex; flex-wrap:wrap; gap:.3rem .9rem; margin:.6rem 0 0; font-size:.74rem; color:#6b7280; }
.dcal-legend span { display:inline-flex; align-items:center; gap:.35rem; }
.dcal-swatch { display:inline-block; width:12px; height:12px; border-radius:4px; background:#f3efff; border:1px solid #ddd6fe; }
.dcal-detail { margin-top:.7rem; padding:.7rem .9rem; border-radius:12px; background:#f5f3ff; scroll-margin-bottom:5rem; }
.dcal-detail-head { margin:0 0 .3rem; font-size:.88rem; font-weight:600; color:#432ba8; }
.dcal-sub { margin:.5rem 0 .15rem; font-size:.78rem; color:#6b7280; }
.dcal-sub.is-check { display:flex; align-items:center; gap:.35rem; }
.dcal-sub.is-check::before { content:''; width:7px; height:7px; border-radius:50%; background:#0ea5e9; }
.dcal-item { display:flex; justify-content:space-between; gap:.6rem; margin:.2rem 0; font-size:.86rem; color:#374151; }
.dcal-item small { flex:none; padding:0 8px; border-radius:999px; background:#fee2e2; color:#b91c1c; font-size:.72rem; }
.dcal-item.is-done small { background:#dcfce7; color:#166534; }
.dcal-item.is-check small { background:#e0f2fe; color:#075985; }
.dcal-none { margin:.3rem 0 0; font-size:.84rem; color:#6b7280; }

/* หัวข้อปฏิทิน: กดเพื่อเปิด/ปิด */
.due-calendar-title[role="button"] { display:flex; align-items:center; justify-content:space-between; gap:.5rem; margin-bottom:0; cursor:pointer; user-select:none; }
.due-calendar-title[role="button"]::after { content:''; flex:none; width:.55rem; height:.55rem; border-right:2px solid #7c3aed; border-bottom:2px solid #7c3aed; transform:rotate(45deg); transition:transform .2s; margin-right:.2rem; }
.due-calendar-title[aria-expanded="true"] { margin-bottom:.5rem; }
.due-calendar-title[aria-expanded="true"]::after { transform:rotate(-135deg); }
.dcal-count { display:inline-flex; align-items:center; justify-content:center; min-width:1.55rem; height:1.55rem; padding:0 .45rem; margin-left:.4rem; border-radius:999px; background:#7c3aed; color:#fff; font-size:.78rem; font-weight:400; line-height:1; vertical-align:middle; }
.dcal-count[hidden] { display:none; }

/* =====================================================
   TEACHER AREA THEME  (เมนูซ้ายแบ่งหมวด + ธีมม่วงเดียวกัน)
   ===================================================== */
#teacher-dashboard{background:#f7f5ff;color:#1f1b2e}
#teacher-dashboard > div{max-width:82rem}
#teacher-dashboard .teacher-card{border:1px solid #e4dcfb;border-radius:1rem;box-shadow:none;background:#fff}
#teacher-dashboard h1{color:#2e1065}
#teacher-dashboard h2,#teacher-dashboard h3{color:#2e1065}
#teacher-dashboard .text-gray-800{color:#2e1065}
#teacher-dashboard .teacher-tool-button{border:1.5px solid #c4b5fd;border-radius:.75rem;background:#fff;color:#4c1d95}
#teacher-dashboard .teacher-tool-button:hover{background:#f1ecff}
#teacher-dashboard .teacher-tool-button.is-primary{background:#5b21b6;border-color:#5b21b6;color:#fff}
#teacher-dashboard .teacher-tool-button.is-primary:hover{background:#4c1d95}
#teacher-dashboard th{color:#5b5870;font-weight:500}
#teacher-dashboard :focus-visible{outline:3px solid #a78bfa;outline-offset:2px}

#teacher-sidebar{display:none}
#teacher-dashboard.has-sidebar #teacher-sidebar{display:flex}
#teacher-sidebar{position:fixed;top:0;left:0;bottom:0;width:272px;box-sizing:border-box;z-index:30;background:#2e1065;padding:28px 18px;flex-direction:column;gap:24px;overflow-y:auto;font-family:'AppFont',sans-serif}
#teacher-sidebar .ts-brand{padding:0 10px}
#teacher-sidebar .ts-brand b{display:block;font-size:20px;font-weight:500;color:#fff}
#teacher-sidebar .ts-brand span{display:block;margin-top:4px;font-size:13px;color:#c4b5fd;font-weight:300}
#teacher-sidebar nav{display:flex;flex-direction:column;gap:22px}
#teacher-sidebar .ts-group{display:flex;flex-direction:column;gap:4px}
#teacher-sidebar .ts-group-title{margin:0 0 4px;padding:0 10px;font-size:12px;color:#c4b5fd}
#teacher-sidebar .ts-item{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;box-sizing:border-box;border:0;border-radius:12px;background:transparent;color:#ece4ff;padding:10px 14px;font:300 15px 'AppFont',sans-serif;text-align:left;cursor:pointer}
#teacher-sidebar .ts-item:hover{background:rgba(255,255,255,.08)}
#teacher-sidebar .ts-item[aria-current="page"]{background:#5b21b6;color:#fff;font-weight:500;box-shadow:inset 4px 0 0 #ddd6fe}
#teacher-sidebar .ts-badge{background:#fde68a;color:#713f12;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:500}
#teacher-sidebar .ts-badge.hidden{display:none}
#teacher-sidebar .ts-foot{margin-top:auto;padding:0 10px}
#teacher-sidebar .ts-logout{width:100%;min-height:44px;background:transparent;color:#fff;border:1.5px solid #a78bfa;border-radius:12px;padding:10px 14px;font:300 14px 'AppFont',sans-serif;text-align:left;cursor:pointer}
#teacher-sidebar .ts-logout:hover{background:rgba(255,255,255,.08)}
#teacher-dashboard.has-sidebar > div{margin-left:272px;margin-right:0;width:auto;max-width:none;padding-left:36px;padding-right:36px}
#teacher-dashboard.has-sidebar #teacher-dashboard-logout{display:none}
@media (max-width:1023px){
  #teacher-sidebar{position:static;width:auto;flex-direction:row;align-items:center;gap:12px;padding:10px 12px;overflow-x:auto;overflow-y:hidden}
  #teacher-sidebar .ts-brand,#teacher-sidebar .ts-foot,#teacher-sidebar .ts-group-title{display:none}
  #teacher-sidebar nav,#teacher-sidebar .ts-group{flex-direction:row;gap:6px}
  #teacher-sidebar .ts-item{white-space:nowrap;width:auto}
  #teacher-dashboard.has-sidebar > div{margin-left:0;padding-left:16px;padding-right:16px}
  #teacher-dashboard.has-sidebar #teacher-dashboard-logout{display:inline-block}
}

/* หมวด "ภาพรวม" = แสดงเฉพาะการ์ดภาพรวม (หมวดอื่นใช้โหมด data-focus ของ class.js) */
#teacher-dashboard.has-sidebar:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #teacher-analytics-card,
#teacher-dashboard.has-sidebar:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #teacher-exam-entry,
#teacher-dashboard.has-sidebar:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #teacher-review-card,
#teacher-dashboard.has-sidebar:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #teacher-room-selection,
#teacher-dashboard.has-sidebar:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #teacher-viewlog-card{display:none!important}
/* ซ่อนแถบเมนูเดิมในส่วนหัว (ซ้ำกับเมนูซ้าย) */
#teacher-dashboard.has-sidebar .class-nav-holder{display:none!important}

/* หัวหน้าครูให้เรียบ และซ่อนแถบเมนูเดิมที่ซ้ำกับเมนูซ้าย */
#teacher-dashboard .ts-flat{background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0 0 4px!important;color:#2e1065!important}
#teacher-dashboard .ts-flat h1{color:#2e1065!important;font-size:1.9rem!important;font-weight:500!important}
#teacher-dashboard .ts-flat p{color:#5b5870!important}
#teacher-dashboard .ts-flat #teacher-welcome{color:#5b5870!important}
#teacher-dashboard .ts-flat > div > p:first-child{color:#5b21b6!important;font-size:.8rem!important}

/* ===== หน้าแรก / สถานะรายห้อง (ข้อมูลจริง) ===== */
#teacher-dashboard .ts-home{display:flex;flex-direction:column;gap:1.25rem;margin-bottom:1.25rem}
#teacher-dashboard .ts-pagehead{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1rem}
#teacher-dashboard .ts-pagehead h1{margin:0;font-size:1.9rem;font-weight:500;color:#2e1065;line-height:1.25}
#teacher-dashboard .ts-pagehead p{margin:.35rem 0 0;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-pagehead-actions{display:flex;flex-wrap:wrap;gap:.6rem}
#teacher-dashboard .ts-h2{margin:0;font-size:1.2rem;font-weight:500;color:#2e1065}
#teacher-dashboard .ts-sub{margin:.25rem 0 .9rem;font-size:.875rem;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-btn{min-height:44px;box-sizing:border-box;border:1.5px solid #c4b5fd;border-radius:.75rem;background:#fff;color:#4c1d95;padding:.5rem 1.1rem;font:inherit;font-size:.9rem;cursor:pointer}
#teacher-dashboard .ts-btn:hover{background:#f1ecff}
#teacher-dashboard .ts-btn.is-primary{background:#5b21b6;border-color:#5b21b6;color:#fff}
#teacher-dashboard .ts-btn.is-primary:hover{background:#4c1d95}
#teacher-dashboard .ts-btn.is-danger{background:#fee2e2;border-color:#fee2e2;color:#7f1d1d}
#teacher-dashboard .ts-btn-block{display:block;width:100%}
#teacher-dashboard .ts-today{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
#teacher-dashboard .ts-today-card{display:flex;flex-direction:column;gap:.55rem;background:#fff;border:1px solid #e4dcfb;border-radius:1rem;padding:1.25rem}
#teacher-dashboard .ts-today-card.is-danger{border-color:#fecaca}
#teacher-dashboard .ts-today-card p{margin:0}
#teacher-dashboard .ts-today-label{font-size:.875rem;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-today-big{font-size:2.2rem;line-height:1.1;color:#4c1d95;font-weight:500}
#teacher-dashboard .ts-today-card.is-danger .ts-today-big{color:#991b1b;font-size:1.9rem}
#teacher-dashboard .ts-today-big span{font-size:1rem;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-today-note{font-size:.875rem;color:#374151;font-weight:300;flex:1}
#teacher-dashboard .ts-split{display:flex;flex-wrap:wrap;gap:1.25rem;align-items:flex-start}
#teacher-dashboard .ts-split > section:first-child{flex:2 1 420px;min-width:0}
#teacher-dashboard .ts-split > section:last-child{flex:1 1 260px;min-width:0}
#teacher-dashboard .ts-card{background:#fff;border:1px solid #e4dcfb;border-radius:1rem;padding:1.4rem;box-sizing:border-box}
#teacher-dashboard .ts-rates{display:flex;flex-direction:column;gap:.9rem}
#teacher-dashboard .ts-rate{display:flex;flex-direction:column;gap:.4rem;width:100%;background:none;border:0;padding:.15rem 0;font:inherit;text-align:left;cursor:pointer;color:#1f1b2e}
#teacher-dashboard .ts-rate:hover .ts-rate-top{color:#5b21b6}
#teacher-dashboard .ts-rate-top{display:flex;justify-content:space-between;gap:.75rem;font-size:.95rem}
#teacher-dashboard .ts-rate-pct{color:#374151;font-weight:300}
#teacher-dashboard .ts-bar{height:10px;border-radius:99px;background:#ede9fe;overflow:hidden;min-width:80px;flex:1}
#teacher-dashboard .ts-bar.is-bad{background:#fee2e2}
#teacher-dashboard .ts-bar-fill{height:100%;background:#6d28d9}
#teacher-dashboard .ts-bar.is-bad .ts-bar-fill{background:#b91c1c}
#teacher-dashboard .ts-shortcuts{display:flex;flex-direction:column;gap:.6rem;margin-top:.9rem}
#teacher-dashboard .ts-shortcuts .ts-btn{text-align:left;background:#f1ecff;border-color:#f1ecff;color:#3b0764}
#teacher-dashboard .ts-shortcuts .ts-btn:hover{background:#e4dcfb}
#teacher-dashboard .ts-table-wrap{overflow-x:auto}
#teacher-dashboard .ts-table{width:100%;border-collapse:collapse}
#teacher-dashboard .ts-table th{padding:.7rem .75rem;border-bottom:1.5px solid #e4dcfb;text-align:left;font-size:.8rem;color:#5b5870;font-weight:400;white-space:nowrap}
#teacher-dashboard .ts-table td{padding:.6rem .75rem;border-bottom:1px solid #f0ebff;font-size:.95rem;font-weight:300}
#teacher-dashboard .ts-table td.is-miss{color:#991b1b}
#teacher-dashboard .ts-rate-cell{display:flex;align-items:center;gap:.6rem;min-width:9rem}
#teacher-dashboard .ts-rate-cell span{font-size:.8rem;color:#5b5870;min-width:2.5rem}
#teacher-dashboard .ts-room-meta{display:block;margin-top:.2rem;font-size:.8rem;color:#5b5870;font-weight:300}
@media (max-width:1100px){#teacher-dashboard .ts-today{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){#teacher-dashboard .ts-today{grid-template-columns:minmax(0,1fr)}}

/* หน้าแรก: แสดงเฉพาะเมื่ออยู่หน้าแรก / สถานะรายห้อง: แสดงพร้อมการ์ดภาพรวม */
#teacher-dashboard #ts-home{display:none}
#teacher-dashboard[data-ts-home]:not([data-focus]):not([data-page="room"]):not([data-page="exam"]):not([data-page="analytics"]) #ts-home{display:flex}
#teacher-dashboard[data-ts-home] #teacher-overview-card,
#teacher-dashboard[data-ts-home] #ts-room-table,
#teacher-dashboard[data-focus] #ts-room-table,
#teacher-dashboard[data-page="room"] #ts-room-table,
#teacher-dashboard[data-page="exam"] #ts-room-table,
#teacher-dashboard[data-page="analytics"] #ts-room-table{display:none!important}

/* ===== การ์ดสรุปแบบตัวอย่าง: KPI, ตาราง, กราฟ ===== */
#teacher-dashboard .ts-card-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:.9rem;margin-bottom:.4rem}
#teacher-dashboard .ts-card-tools{display:flex;flex-wrap:wrap;align-items:center;gap:.9rem}
#teacher-dashboard .ts-select{display:flex;align-items:center;gap:.5rem;font-size:.875rem;color:#374151;font-weight:300}
#teacher-dashboard .ts-select select{min-height:44px;box-sizing:border-box;border:1.5px solid #c4b5fd;border-radius:.75rem;background:#fff;color:#1f1b2e;padding:.4rem .8rem;font:inherit;font-size:.875rem}
#teacher-dashboard .ts-pill{display:inline-block;border-radius:999px;padding:.2rem .8rem;font-size:.8rem;white-space:nowrap}
#teacher-dashboard .ts-pill.is-ok{background:#dcfce7;color:#14532d}
#teacher-dashboard .ts-pill.is-warn{background:#fef3c7;color:#713f12}
#teacher-dashboard .ts-pill.is-bad{background:#fee2e2;color:#7f1d1d}
#teacher-dashboard .ts-pill.is-mute{background:#f3f4f6;color:#374151}
#teacher-dashboard .ts-ok{margin:.5rem 0 0;padding:.7rem 1rem;border-radius:.9rem;background:#f0fdf4;color:#166534;font-size:.9rem}
#teacher-dashboard .ts-more{margin:.8rem 0 0;text-align:center}
#teacher-dashboard .ts-link{background:none;border:0;color:#4c1d95;text-decoration:underline;font:inherit;font-size:.875rem;cursor:pointer;min-height:44px}
#teacher-dashboard .ts-side{display:flex;flex-direction:column;gap:1.25rem;flex:1 1 280px;min-width:0}
#teacher-dashboard .ts-split > section:first-child{flex:2 1 460px}
#teacher-dashboard .ts-split > .ts-side{flex:1 1 280px}
#teacher-dashboard .ts-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1rem}
#teacher-dashboard .ts-kpis-3{grid-template-columns:repeat(3,minmax(0,1fr))}
#teacher-dashboard .ts-kpi{background:#fff;border:1px solid #e4dcfb;border-radius:1rem;padding:1.1rem 1.25rem}
#teacher-dashboard .ts-kpi p{margin:0}
#teacher-dashboard .ts-kpi-label{font-size:.875rem;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-kpi-value{margin-top:.3rem;font-size:2.1rem;line-height:1.1;color:#4c1d95;font-weight:500}
#teacher-dashboard .ts-kpi-value span{font-size:.9rem;color:#5b5870;font-weight:300}
#teacher-dashboard .ts-kpi.is-ok .ts-kpi-value{color:#166534}
#teacher-dashboard .ts-kpi.is-bad .ts-kpi-value{color:#991b1b}
#teacher-dashboard .ts-kpi.is-warn .ts-kpi-value{color:#854d0e}
#teacher-dashboard .ts-exam-dash,#teacher-dashboard .ts-view-top,#teacher-dashboard .ts-stats-extra{display:flex;flex-direction:column;gap:1.25rem;margin-bottom:1.25rem}
#teacher-dashboard .ts-chart{display:flex;gap:.5rem;align-items:flex-end}
#teacher-dashboard .ts-chart-col{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:.35rem}
#teacher-dashboard .ts-chart-track{width:100%;height:180px;display:flex;align-items:flex-end}
#teacher-dashboard .ts-chart-bar{width:100%;min-height:2px;background:#c4b5fd;border-radius:6px 6px 0 0}
#teacher-dashboard .ts-chart-bar.is-today{background:#5b21b6}
#teacher-dashboard .ts-chart-val{font-size:.75rem;color:#374151;min-height:1rem}
#teacher-dashboard .ts-chart-day{font-size:.75rem;color:#5b5870}
@media (max-width:1100px){#teacher-dashboard .ts-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:640px){#teacher-dashboard .ts-kpis,#teacher-dashboard .ts-kpis-3{grid-template-columns:repeat(2,minmax(0,1fr))}}

/* แสดงเฉพาะหมวดที่เกี่ยวข้อง */
#teacher-dashboard:not([data-focus="exam"]) #ts-exam-dash,
#teacher-dashboard[data-page="exam"] #ts-exam-dash,
#teacher-dashboard:not([data-focus="teacher-viewlog-card"]) #ts-view-top,
#teacher-dashboard[data-page="room"] #ts-view-top,
#teacher-dashboard:not([data-focus="teacher-analytics-card"]) #ts-stats-extra,
#teacher-dashboard[data-page="room"] #ts-stats-extra{display:none!important}

/* ===== รอบจัดสี/ตัวอักษร: ไล่สี จัดบรรทัดไทยไม่ให้ขาดกลางคำ ===== */
#teacher-dashboard{background:linear-gradient(180deg,#f3efff 0%,#f9f7ff 38%,#f7f5ff 100%)}
#teacher-dashboard, #teacher-sidebar{line-break:strict;word-break:normal;overflow-wrap:normal}
#teacher-dashboard h1,#teacher-dashboard h2,#teacher-dashboard h3,#teacher-dashboard .ts-sub,#teacher-dashboard .ts-today-note,#teacher-dashboard .teacher-dialog-hint,#teacher-dashboard .text-sm{text-wrap:balance}
#teacher-dashboard .ts-btn,#teacher-dashboard .ts-pill,#teacher-dashboard th,#teacher-dashboard .teacher-tool-button{white-space:nowrap}
#teacher-dashboard td{overflow-wrap:break-word;word-break:normal}

/* เมนูซ้าย */
#teacher-sidebar{background:linear-gradient(180deg,#2e1065 0%,#3b0f86 55%,#4c1d95 100%);box-shadow:4px 0 24px rgba(46,16,101,.18)}
#teacher-sidebar .ts-brand{padding:0 10px 18px;border-bottom:1px solid rgba(196,181,253,.25)}
#teacher-sidebar .ts-brand b{font-size:19px;line-height:1.35;white-space:nowrap;letter-spacing:.2px}
#teacher-sidebar .ts-brand span{font-size:12.5px;white-space:nowrap}
#teacher-sidebar .ts-item{white-space:nowrap;font-size:14.5px;padding:10px 12px;transition:background .15s}
#teacher-sidebar .ts-item > span:first-child{overflow:hidden;text-overflow:ellipsis}
#teacher-sidebar .ts-item[aria-current="page"]{background:linear-gradient(90deg,#7c3aed 0%,#5b21b6 100%);box-shadow:inset 4px 0 0 #ddd6fe,0 6px 16px rgba(20,8,60,.35)}
#teacher-sidebar .ts-group-title{letter-spacing:.3px;text-transform:none}
#teacher-sidebar .ts-logout{background:rgba(255,255,255,.06)}

/* หัวหน้าครูเก่า: ย่อให้เหลือบรรทัดต้อนรับ (ชื่อระบบอยู่ที่เมนูซ้ายแล้ว) */
#teacher-dashboard .ts-flat > div > p:first-child,
#teacher-dashboard .ts-flat h1{display:none!important}
#teacher-dashboard .ts-flat{padding:0 0 .25rem!important}
#teacher-dashboard .ts-flat #teacher-welcome{margin:0!important;font-size:.9rem;color:#5b5870!important}

/* ปุ่มและการ์ดไล่สี */
#teacher-dashboard .ts-btn.is-primary,
#teacher-dashboard .teacher-tool-button.is-primary{background:linear-gradient(135deg,#7c3aed 0%,#5b21b6 55%,#4c1d95 100%);border-color:#5b21b6;color:#fff;box-shadow:0 4px 12px rgba(91,33,182,.25)}
#teacher-dashboard .ts-btn.is-primary:hover,
#teacher-dashboard .teacher-tool-button.is-primary:hover{background:linear-gradient(135deg,#6d28d9 0%,#4c1d95 100%)}
#teacher-dashboard .ts-today-card,#teacher-dashboard .ts-kpi{position:relative;overflow:hidden;background:linear-gradient(160deg,#ffffff 0%,#f8f5ff 100%);box-shadow:0 6px 18px rgba(91,33,182,.06)}
#teacher-dashboard .ts-today-card::before,#teacher-dashboard .ts-kpi::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#8b5cf6,#5b21b6)}
#teacher-dashboard .ts-today-card.is-danger::before,#teacher-dashboard .ts-kpi.is-bad::before{background:linear-gradient(90deg,#f87171,#b91c1c)}
#teacher-dashboard .ts-kpi.is-ok::before{background:linear-gradient(90deg,#4ade80,#15803d)}
#teacher-dashboard .ts-kpi.is-warn::before{background:linear-gradient(90deg,#fbbf24,#b45309)}
#teacher-dashboard .ts-bar-fill{background:linear-gradient(90deg,#a78bfa,#5b21b6)}
#teacher-dashboard .ts-bar.is-bad .ts-bar-fill{background:linear-gradient(90deg,#f87171,#b91c1c)}
#teacher-dashboard .ts-chart-bar{background:linear-gradient(180deg,#c4b5fd,#a78bfa)}
#teacher-dashboard .ts-chart-bar.is-today{background:linear-gradient(180deg,#7c3aed,#4c1d95)}
#teacher-dashboard .teacher-card,#teacher-dashboard .ts-card{box-shadow:0 8px 24px rgba(91,33,182,.06);background:linear-gradient(180deg,#fff 0%,#fdfcff 100%)}

/* หัวข้อและการจัดวางให้เรียบร้อย */
#teacher-dashboard .ts-pagehead h1{font-size:1.75rem;background:linear-gradient(90deg,#2e1065,#6d28d9);-webkit-background-clip:text;background-clip:text;color:transparent}
#teacher-dashboard .ts-h2{line-height:1.4}
#teacher-dashboard .ts-today-label{min-height:1.4em}
#teacher-dashboard .ts-today-big{white-space:nowrap}
#teacher-dashboard .ts-today-note{min-height:2.8em}
#teacher-dashboard .teacher-card-head,#teacher-dashboard .ts-card-head{align-items:center}
#teacher-dashboard .teacher-card h2,#teacher-dashboard .teacher-card h3{line-height:1.4}

/* ห้ามแสดงประวัติการเข้าดูในหน้าข้อสอบและหน้าห้อง */
#teacher-dashboard[data-page="exam"] #teacher-viewlog-card,
#teacher-dashboard[data-page="exam"] #ts-view-top,
#teacher-dashboard[data-page="exam"] #ts-exam-dash,
#teacher-dashboard[data-page="room"] #teacher-viewlog-card{display:none!important}

/* ===== แถบหัวข้อด้านบน + พับเมนู + ไม่ตัดบรรทัด ===== */
#teacher-dashboard.has-sidebar > div > header{display:none!important}
#teacher-dashboard .ts-pagehead h1{display:none}
#teacher-dashboard .ts-topbar{position:sticky;top:0;z-index:25;display:flex;align-items:center;gap:1rem;margin:-1.5rem -1rem 1.25rem;padding:.85rem 1rem;background:linear-gradient(90deg,rgba(243,239,255,.96),rgba(249,247,255,.96));backdrop-filter:blur(6px);border-bottom:1px solid #e4dcfb}
#teacher-dashboard .ts-topbar-title{margin:0;font-size:1.5rem;font-weight:500;line-height:1.3;white-space:nowrap;background:linear-gradient(90deg,#2e1065,#6d28d9);-webkit-background-clip:text;background-clip:text;color:transparent}
#teacher-dashboard .ts-toggle{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;box-sizing:border-box;padding:.4rem .9rem;border:1.5px solid #c4b5fd;border-radius:.75rem;background:#fff;color:#4c1d95;font:inherit;font-size:.9rem;cursor:pointer;white-space:nowrap}
#teacher-dashboard .ts-toggle:hover{background:#f1ecff}
#teacher-dashboard.has-sidebar #teacher-sidebar{transition:transform .28s ease}
#teacher-dashboard.has-sidebar > div{transition:margin-left .28s ease}
#teacher-dashboard.ts-collapsed #teacher-sidebar{transform:translateX(-100%);box-shadow:none;pointer-events:none}
#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:0}
@media (max-width:1023px){
  #teacher-dashboard.ts-collapsed #teacher-sidebar{display:none}
  #teacher-dashboard .ts-topbar{margin:-1rem -1rem 1rem}
  #teacher-dashboard .ts-topbar-title{font-size:1.2rem;white-space:normal}
}

/* ตัวอักษรในตารางและป้ายต่าง ๆ ไม่ตัดบรรทัด */
#teacher-dashboard .ts-table td,#teacher-dashboard .ts-table th,
#teacher-dashboard .ts-today-label,#teacher-dashboard .ts-today-note,
#teacher-dashboard .ts-rate-top,#teacher-dashboard .ts-rate-top span,
#teacher-dashboard .ts-kpi-label,#teacher-dashboard .ts-kpi-value,
#teacher-dashboard .ts-select,#teacher-dashboard .ts-h2{white-space:nowrap}
#teacher-dashboard .ts-today-note{min-height:0;overflow:hidden;text-overflow:ellipsis}
#teacher-dashboard .ts-rate-top span:first-child{overflow:hidden;text-overflow:ellipsis}
@media (min-width:1100px){#teacher-dashboard .ts-sub{white-space:nowrap}}

/* หน้าข้อสอบ: แสดงเฉพาะแผงข้อสอบจริง ไม่ให้การ์ดทางเข้า/การ์ดสรุปแวบขึ้นมาซ้อนก่อน */
#teacher-dashboard[data-focus="exam"] #teacher-exam-entry,
#teacher-dashboard[data-focus="exam"] #ts-exam-dash,
#teacher-dashboard #ts-exam-dash{display:none!important}

/* ===== เมนูซ้ายแบบแผงโค้งมนลอยในหน้า (เข้ากับระบบนักเรียน) ===== */
#teacher-sidebar{top:16px;left:16px;bottom:16px;width:256px;border-radius:28px;padding:24px 14px;box-shadow:0 18px 44px rgba(46,16,101,.28),0 2px 0 rgba(255,255,255,.08) inset;border:1px solid rgba(196,181,253,.28);transform-origin:100% 36px;transition:transform .32s cubic-bezier(.2,.8,.2,1),opacity .24s ease,visibility 0s linear 0s}
#teacher-sidebar .ts-brand{padding:0 12px 16px}
#teacher-sidebar .ts-item{border-radius:16px}
#teacher-sidebar .ts-item[aria-current="page"]{border-radius:16px}
#teacher-sidebar .ts-logout{border-radius:999px;text-align:center}
#teacher-dashboard.has-sidebar > div{margin-left:292px;transition:margin-left .32s cubic-bezier(.2,.8,.2,1)}
/* พับเก็บ: แผงหดเข้าไปที่ปุ่มเมนู แล้วเนื้อหาขยายเต็ม ไม่ซ้อนกัน */
#teacher-dashboard.ts-collapsed #teacher-sidebar{transform:translateX(40px) scale(.12);opacity:0;visibility:hidden;pointer-events:none;box-shadow:none;transition:transform .32s cubic-bezier(.2,.8,.2,1),opacity .24s ease,visibility 0s linear .32s}
#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:0}
#teacher-dashboard .ts-toggle{border-radius:999px;padding:.4rem 1.1rem;background:linear-gradient(135deg,#fff,#f5f1ff);box-shadow:0 4px 12px rgba(91,33,182,.12)}
#teacher-dashboard .ts-topbar{border-radius:22px;margin:0 0 1.25rem;padding:.7rem 1rem;border:1px solid #e4dcfb;box-shadow:0 6px 18px rgba(91,33,182,.08);top:12px}
@media (max-width:1023px){
  #teacher-sidebar{position:static;width:auto;margin:10px;border-radius:22px;padding:10px 12px;transform-origin:50% 0}
  #teacher-dashboard.ts-collapsed #teacher-sidebar{display:none}
  #teacher-dashboard.has-sidebar > div{margin-left:0}
}

/* ===== ลดช่องว่าง / พับเมนูให้สมูทขึ้น / ลดขนาดตัวอักษร ===== */
#teacher-dashboard.has-sidebar > div{margin-left:284px;padding-left:12px;padding-right:24px;transition:margin-left .45s cubic-bezier(.22,.61,.36,1)}
#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:0;padding-left:24px}
#teacher-sidebar{width:256px;will-change:transform,opacity;backface-visibility:hidden;transform-origin:calc(100% + 40px) 44px;transition:transform .45s cubic-bezier(.22,.61,.36,1),opacity .35s ease,visibility 0s linear 0s}
#teacher-dashboard.ts-collapsed #teacher-sidebar{transform:translate(70px,-8px) scale(.18);opacity:0;visibility:hidden;transition:transform .45s cubic-bezier(.22,.61,.36,1),opacity .3s ease .1s,visibility 0s linear .45s}
@media (max-width:1023px){#teacher-dashboard.has-sidebar > div,#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:0;padding-left:16px;padding-right:16px}}
#teacher-dashboard .ts-topbar-title{font-size:1.3rem}
#teacher-dashboard .ts-h2{font-size:1.05rem}
#teacher-dashboard .ts-sub{font-size:.8rem}
#teacher-dashboard .ts-today-big{font-size:1.9rem}
#teacher-dashboard .ts-today-card.is-danger .ts-today-big{font-size:1.6rem}
#teacher-dashboard .ts-kpi-value{font-size:1.8rem}
#teacher-dashboard .ts-table td{font-size:.88rem}
#teacher-dashboard .ts-table th{font-size:.76rem}
#teacher-dashboard .ts-btn,#teacher-dashboard .ts-toggle{font-size:.85rem}
#teacher-dashboard .ts-today-label,#teacher-dashboard .ts-today-note,#teacher-dashboard .ts-kpi-label{font-size:.8rem}
#teacher-dashboard .ts-rate-top{font-size:.88rem}
#teacher-dashboard .teacher-card h2,#teacher-dashboard .teacher-card .text-lg{font-size:1.05rem}
#teacher-sidebar .ts-item{font-size:14px}
#teacher-sidebar .ts-brand b{font-size:17.5px}

/* ===== โครงรูปตัว L: แถบบนยาวนิ่งเสมอ + เมนูซ้ายไหลขึ้น/ลง ===== */
#teacher-dashboard.has-sidebar{background:linear-gradient(135deg,#2e1065 0%,#3b0f86 55%,#4c1d95 100%);min-height:100vh}
#teacher-dashboard .ts-topbar{position:fixed;top:0;left:0;right:0;height:64px;z-index:50;display:flex;align-items:center;gap:1.1rem;box-sizing:border-box;margin:0;padding:0 1.4rem;background:transparent;border:0;border-radius:0;box-shadow:none;backdrop-filter:none}
#teacher-dashboard .ts-topbar-brand{font-size:1.1rem;font-weight:500;color:#fff;white-space:nowrap;margin-right:.4rem}
#teacher-dashboard .ts-topbar-title{margin:0;font-size:1.1rem;font-weight:400;color:#e9ddff;-webkit-text-fill-color:#e9ddff;background:none;white-space:nowrap;padding-left:1.1rem;border-left:1.5px solid rgba(196,181,253,.4)}
#teacher-dashboard .ts-toggle{background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.35);color:#fff;box-shadow:none;border-radius:999px;min-height:40px;padding:.3rem 1rem}
#teacher-dashboard .ts-toggle:hover{background:rgba(255,255,255,.22)}

#teacher-sidebar{top:64px;left:0;bottom:0;width:248px;border-radius:0;background:none;border:0;box-shadow:none;padding:6px 14px 18px;overflow:hidden;transform:none!important;opacity:1!important;visibility:visible!important;transition:none;will-change:auto;z-index:30}
#teacher-sidebar .ts-brand{display:none}
#teacher-sidebar > nav,#teacher-sidebar > .ts-foot{transition:transform .5s cubic-bezier(.22,.61,.36,1),opacity .35s ease;will-change:transform,opacity}
#teacher-sidebar > .ts-foot{transition-delay:.04s}
#teacher-dashboard.ts-collapsed #teacher-sidebar{pointer-events:none}
#teacher-dashboard.ts-collapsed #teacher-sidebar > nav,
#teacher-dashboard.ts-collapsed #teacher-sidebar > .ts-foot{transform:translateY(-110%);opacity:0}
#teacher-sidebar .ts-group-title{color:#d8c8ff}
#teacher-sidebar .ts-item{border-radius:16px}
#teacher-sidebar .ts-item[aria-current="page"]{background:rgba(255,255,255,.16);box-shadow:inset 4px 0 0 #ddd6fe}

#teacher-dashboard.has-sidebar > div{margin:64px 12px 0 248px;width:auto;max-width:none;box-sizing:border-box;padding:24px 28px 48px;min-height:calc(100vh - 64px);background:linear-gradient(180deg,#f3efff 0%,#f9f7ff 38%,#f7f5ff 100%);border-radius:28px 28px 0 0;transition:margin-left .5s cubic-bezier(.22,.61,.36,1)}
#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:12px;padding-left:28px}
@media (max-width:1023px){
  #teacher-sidebar{position:fixed;width:260px;background:linear-gradient(180deg,#2e1065,#4c1d95);border-radius:0 0 22px 0;box-shadow:0 18px 40px rgba(20,8,60,.4);padding:10px 14px 18px;z-index:60}
  #teacher-dashboard.ts-collapsed #teacher-sidebar{display:block;box-shadow:none;background:none}
  #teacher-dashboard.has-sidebar > div,#teacher-dashboard.ts-collapsed.has-sidebar > div{margin:64px 8px 0 8px;padding:16px}
  #teacher-dashboard .ts-topbar-brand{font-size:.95rem}
  #teacher-dashboard .ts-topbar-title{display:none}
}

/* แก้: แถบบนเป็น section (ไม่ชน selector > div) และเมนูซ้ายเลื่อนดูได้เมื่อจอเตี้ย */
#teacher-sidebar{overflow-y:auto;overflow-x:hidden}
#teacher-dashboard.ts-collapsed #teacher-sidebar{overflow:hidden}

/* ===== แก้พื้นหลังกรอบสีม่วง (บังคับสี) + จัดหน้าสำหรับมือถือ ===== */
#teacher-dashboard.has-sidebar{position:relative;background:#2e1065!important;background-image:linear-gradient(135deg,#2e1065 0%,#3b0f86 55%,#4c1d95 100%)!important}
#teacher-dashboard.has-sidebar::before{content:"";position:fixed;inset:0;z-index:0;background:linear-gradient(135deg,#2e1065 0%,#3b0f86 55%,#4c1d95 100%);pointer-events:none}
#teacher-dashboard.has-sidebar > div{position:relative;z-index:1}
#teacher-dashboard .ts-topbar{color:#fff}
#teacher-dashboard .ts-topbar-brand{color:#fff!important;-webkit-text-fill-color:#fff}
#teacher-dashboard .ts-toggle{color:#fff!important;background:rgba(255,255,255,.14)!important}
#teacher-sidebar .ts-item{color:#efe7ff!important;background:transparent}
#teacher-sidebar .ts-item[aria-current="page"]{color:#fff!important;background:rgba(255,255,255,.18)!important}
#teacher-sidebar .ts-group-title{color:#d8c8ff!important}
#teacher-sidebar .ts-logout{color:#fff!important;background:rgba(255,255,255,.1)!important;border-color:rgba(255,255,255,.4)!important}

@media (max-width:1023px){
  #teacher-sidebar{background:linear-gradient(180deg,#2e1065,#4c1d95)!important}
  #teacher-dashboard.ts-collapsed #teacher-sidebar{background:none!important}
  #teacher-dashboard .ts-topbar{height:56px;padding:0 .8rem;gap:.6rem}
  #teacher-sidebar{top:56px}
  #teacher-dashboard.has-sidebar > div,#teacher-dashboard.ts-collapsed.has-sidebar > div{margin:56px 6px 0 6px;padding:14px 12px 36px;border-radius:22px 22px 0 0;min-height:calc(100vh - 56px)}
  #teacher-dashboard .ts-topbar-title{display:inline-block;font-size:.9rem;padding-left:.6rem;max-width:42vw;overflow:hidden;text-overflow:ellipsis}
  #teacher-dashboard .ts-topbar-brand{font-size:.88rem;margin-right:0}
  #teacher-dashboard .ts-toggle{min-height:36px;padding:.2rem .7rem;font-size:.8rem}
  #teacher-dashboard .ts-toggle-text{display:none}
}
@media (max-width:640px){
  #teacher-dashboard .ts-topbar-brand{display:none}
  #teacher-dashboard .ts-topbar-title{max-width:70vw;font-size:.95rem;border-left:0;padding-left:0}
  #teacher-dashboard .ts-pagehead{gap:.6rem}
  #teacher-dashboard .ts-pagehead p{font-size:.78rem}
  #teacher-dashboard .ts-pagehead-actions{width:100%}
  #teacher-dashboard .ts-pagehead-actions .ts-btn{flex:1 1 auto;font-size:.78rem;padding:.35rem .7rem;min-height:40px}
  #teacher-dashboard .ts-h2{font-size:.95rem;white-space:normal}
  #teacher-dashboard .ts-today{grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
  #teacher-dashboard .ts-today-card{padding:.8rem .75rem;gap:.35rem}
  #teacher-dashboard .ts-today-big{font-size:1.45rem}
  #teacher-dashboard .ts-today-card.is-danger .ts-today-big{font-size:1.2rem}
  #teacher-dashboard .ts-today-label,#teacher-dashboard .ts-today-note{font-size:.7rem;white-space:normal}
  #teacher-dashboard .ts-today-card .ts-btn{font-size:.72rem;padding:.3rem .4rem;min-height:38px;white-space:normal;line-height:1.25}
  #teacher-dashboard .ts-split{gap:.8rem}
  #teacher-dashboard .ts-split > section:first-child,#teacher-dashboard .ts-split > .ts-side{flex:1 1 100%}
  #teacher-dashboard .ts-card,#teacher-dashboard .teacher-card{padding:.9rem .8rem}
  #teacher-dashboard .ts-card-head{gap:.5rem}
  #teacher-dashboard .ts-select{font-size:.75rem}
  #teacher-dashboard .ts-select select{min-height:38px;font-size:.78rem}
  #teacher-dashboard .ts-table td{font-size:.76rem;padding:.45rem .5rem}
  #teacher-dashboard .ts-table th{font-size:.68rem;padding:.45rem .5rem}
  #teacher-dashboard .ts-table .ts-btn{font-size:.72rem;padding:.2rem .6rem;min-height:36px}
  #teacher-dashboard .ts-pill{font-size:.68rem;padding:.12rem .55rem}
  #teacher-dashboard .ts-rate-top{font-size:.8rem}
  #teacher-dashboard .ts-kpis,#teacher-dashboard .ts-kpis-3{grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
  #teacher-dashboard .ts-kpi{padding:.7rem .8rem}
  #teacher-dashboard .ts-kpi-value{font-size:1.4rem}
  #teacher-dashboard .ts-kpi-label{font-size:.7rem}
  #teacher-dashboard .ts-chart{gap:.2rem}
  #teacher-dashboard .ts-chart-track{height:120px}
  #teacher-dashboard .ts-chart-val,#teacher-dashboard .ts-chart-day{font-size:.6rem}
  #teacher-dashboard .teacher-card h2,#teacher-dashboard .teacher-card .text-lg{font-size:.95rem}
  #teacher-dashboard .teacher-tool-button{font-size:.78rem}
  #teacher-sidebar .ts-item{font-size:13.5px;min-height:42px}
}

/* ===== รอบสุดท้าย: ลดช่องว่างบน มุมโค้ง 4 มุม + มือถือเป็นแถบเมนูบนที่ไหลลงมา ===== */
#teacher-dashboard{--ts-top:56px;--ts-strip:0px}
#teacher-dashboard .ts-topbar{height:var(--ts-top)}
#teacher-sidebar{top:var(--ts-top)}
#teacher-dashboard.has-sidebar > div{margin:calc(var(--ts-top) - 4px) 12px 12px 248px;min-height:calc(100vh - var(--ts-top) - 8px);border-radius:28px;padding-top:22px}
#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-left:12px}

@media (max-width:1023px){
  #teacher-dashboard{--ts-top:52px;--ts-strip:54px}
  #teacher-dashboard.ts-collapsed{--ts-strip:0px}
  #teacher-dashboard .ts-topbar{padding:0 .8rem;gap:.55rem;overflow:hidden}
  #teacher-dashboard .ts-topbar-brand{display:block!important;font-size:.82rem;margin:0;flex:none}
  #teacher-dashboard .ts-toggle{flex:none;min-height:34px;padding:.15rem .75rem;font-size:.78rem}
  #teacher-dashboard .ts-toggle-text{display:inline!important}
  #teacher-dashboard .ts-topbar-title{display:block!important;font-size:.82rem;padding-left:.55rem;border-left:1.5px solid rgba(196,181,253,.4)!important;max-width:none;min-width:0;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto}

  /* แถบเมนูแนวนอนใต้แถบบน ไหลลง/ขึ้น ดันเนื้อหา ไม่ทับ */
  #teacher-sidebar{position:fixed!important;top:var(--ts-top)!important;left:0;right:0;bottom:auto!important;width:auto!important;height:54px;box-sizing:border-box;display:flex!important;flex-direction:row;align-items:center;gap:8px;padding:0 12px!important;overflow-x:auto!important;overflow-y:hidden!important;background:linear-gradient(90deg,#2e1065,#4c1d95)!important;border-radius:0 0 22px 22px!important;box-shadow:0 10px 24px rgba(20,8,60,.3)!important;z-index:40;-webkit-overflow-scrolling:touch;scrollbar-width:none;transition:transform .45s cubic-bezier(.22,.61,.36,1),opacity .3s ease!important}
  #teacher-sidebar::-webkit-scrollbar{display:none}
  #teacher-sidebar > nav{display:flex!important;flex-direction:row!important;gap:6px!important;flex:none}
  #teacher-sidebar .ts-group{flex-direction:row!important;gap:6px!important}
  #teacher-sidebar .ts-group-title,#teacher-sidebar .ts-brand{display:none!important}
  #teacher-sidebar .ts-item{flex:none;width:auto!important;white-space:nowrap;min-height:38px;padding:6px 14px;border-radius:999px;font-size:13px}
  #teacher-sidebar .ts-item[aria-current="page"]{box-shadow:none;background:rgba(255,255,255,.22)!important}
  #teacher-sidebar > .ts-foot{margin:0!important;padding:0!important;flex:none}
  #teacher-sidebar .ts-logout{width:auto;min-height:38px;padding:6px 16px;white-space:nowrap;font-size:13px}
  #teacher-dashboard.ts-collapsed #teacher-sidebar{display:flex!important;transform:translateY(-120%);opacity:0;pointer-events:none;box-shadow:none!important;background:linear-gradient(90deg,#2e1065,#4c1d95)!important}
  #teacher-dashboard.ts-collapsed #teacher-sidebar > nav,
  #teacher-dashboard.ts-collapsed #teacher-sidebar > .ts-foot{transform:none!important;opacity:1!important}

  #teacher-dashboard.has-sidebar > div,#teacher-dashboard.ts-collapsed.has-sidebar > div{margin:calc(var(--ts-top) + var(--ts-strip) - 2px) 6px 8px 6px;padding:16px 12px 32px;border-radius:24px;min-height:calc(100vh - var(--ts-top) - var(--ts-strip));transition:margin-top .45s cubic-bezier(.22,.61,.36,1)}

  /* ตัวหนังสือไม่ตัด: ใช้การเลื่อนแนวนอนแทน */
  #teacher-dashboard .ts-today,#teacher-dashboard .ts-kpis,#teacher-dashboard .ts-kpis-3{display:flex;overflow-x:auto;gap:.65rem;padding-bottom:.4rem;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
  #teacher-dashboard .ts-today-card,#teacher-dashboard .ts-kpi{flex:0 0 190px;scroll-snap-align:start}
  #teacher-dashboard .ts-today-label,#teacher-dashboard .ts-today-note,#teacher-dashboard .ts-kpi-label{white-space:nowrap!important;overflow:visible;text-overflow:clip}
  #teacher-dashboard .ts-today-card .ts-btn{white-space:nowrap!important;font-size:.76rem}
  #teacher-dashboard .ts-h2,#teacher-dashboard .ts-sub,#teacher-dashboard .ts-pagehead p{white-space:nowrap!important}
  #teacher-dashboard .ts-card,#teacher-dashboard .ts-room-table{overflow-x:auto}
  #teacher-dashboard .ts-card-head{flex-wrap:nowrap}
  #teacher-dashboard .ts-pagehead{flex-wrap:nowrap;overflow-x:auto;gap:.6rem;padding-bottom:.2rem}
  #teacher-dashboard .ts-pagehead-actions{width:auto;flex:none;flex-wrap:nowrap}
  #teacher-dashboard .ts-pagehead-actions .ts-btn{white-space:nowrap}
  #teacher-dashboard .ts-split > section:first-child,#teacher-dashboard .ts-split > .ts-side{flex:1 1 100%;min-width:0}
  #teacher-dashboard .ts-rate-top span{white-space:nowrap}
}

/* ===== มือถือ: ลดขนาดตัวหนังสือให้พอดีจอ (ไม่เลื่อนข้าง) — คอมพิวเตอร์ไม่เปลี่ยน ===== */
@media (max-width:1023px){
  #teacher-dashboard .ts-today{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;gap:.5rem;padding:0}
  #teacher-dashboard .ts-kpis,#teacher-dashboard .ts-kpis-3{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;gap:.5rem;padding:0}
  #teacher-dashboard .ts-today-card,#teacher-dashboard .ts-kpi{flex:none;min-width:0;padding:.65rem .6rem;gap:.3rem}
  #teacher-dashboard .ts-card,#teacher-dashboard .ts-room-table{overflow:visible}
  #teacher-dashboard .ts-card-head{flex-wrap:wrap}
  #teacher-dashboard .ts-pagehead{flex-wrap:wrap;overflow:visible}
  #teacher-dashboard .ts-pagehead p{white-space:normal!important;font-size:.7rem}
  #teacher-dashboard .ts-pagehead-actions{width:100%;flex:1 1 100%;flex-wrap:wrap;gap:.4rem}
  #teacher-dashboard .ts-pagehead-actions .ts-btn{flex:1 1 auto;font-size:.7rem;padding:.25rem .5rem;min-height:36px}
  #teacher-dashboard .ts-topbar-brand{font-size:.74rem}
  #teacher-dashboard .ts-topbar-title{font-size:.76rem}
  #teacher-dashboard .ts-toggle{padding:.1rem .6rem;font-size:.74rem;min-height:32px}
  #teacher-dashboard .ts-h2{font-size:.9rem}
  #teacher-dashboard .ts-sub{font-size:.68rem}
  #teacher-dashboard .ts-today-label,#teacher-dashboard .ts-today-note,#teacher-dashboard .ts-kpi-label{font-size:.62rem}
  #teacher-dashboard .ts-today-big{font-size:1.25rem}
  #teacher-dashboard .ts-today-card.is-danger .ts-today-big{font-size:1.05rem}
  #teacher-dashboard .ts-today-big span{font-size:.7rem}
  #teacher-dashboard .ts-kpi-value{font-size:1.25rem}
  #teacher-dashboard .ts-today-card .ts-btn{font-size:.66rem;padding:.2rem .3rem;min-height:34px}
  #teacher-dashboard .ts-table th{font-size:.6rem;padding:.35rem .3rem}
  #teacher-dashboard .ts-table td{font-size:.66rem;padding:.4rem .3rem;white-space:nowrap}
  #teacher-dashboard .ts-table td:first-child{white-space:normal}
  #teacher-dashboard .ts-pill{font-size:.6rem;padding:.1rem .45rem}
  #teacher-dashboard .ts-table .ts-btn{font-size:.62rem;padding:.15rem .45rem;min-height:30px}
  #teacher-dashboard .ts-rate-cell{min-width:0;gap:.3rem}
  #teacher-dashboard .ts-rate-cell .ts-bar{min-width:30px}
  #teacher-dashboard .ts-rate-top{font-size:.72rem}
  #teacher-dashboard .ts-select{font-size:.68rem}
  #teacher-dashboard .ts-select select{font-size:.7rem;min-height:34px;padding:.2rem .5rem}
  /* ตารางสถานะรายห้อง: ซ่อนคอลัมน์รอง ให้พอดีจอ */
  #ts-room-table .ts-table th:nth-child(3),#ts-room-table .ts-table td:nth-child(3),
  #ts-room-table .ts-table th:nth-child(4),#ts-room-table .ts-table td:nth-child(4),
  #ts-room-table .ts-table th:nth-child(5),#ts-room-table .ts-table td:nth-child(5),
  #ts-room-table .ts-table th:nth-child(6),#ts-room-table .ts-table td:nth-child(6),
  #ts-home .ts-split > section:first-child .ts-table th:last-child,
  #ts-home .ts-split > section:first-child .ts-table td:last-child{display:none}
  #teacher-dashboard .ts-chart-track{height:110px}
}

/* ===== แก้: แถบบนทึบค้างไว้เสมอ (เนื้อหาเลื่อนลอดใต้แถบ) + เมนูมือถือเปิด/ปิดได้ ===== */
#teacher-dashboard.has-sidebar{background-image:linear-gradient(90deg,#2e1065 0%,#37107c 50%,#44198f 100%)!important}
#teacher-dashboard.has-sidebar::before{background:linear-gradient(90deg,#2e1065 0%,#37107c 50%,#44198f 100%)!important}
#teacher-dashboard .ts-topbar{background:linear-gradient(90deg,#2e1065 0%,#37107c 50%,#44198f 100%)!important;z-index:70;box-shadow:0 6px 14px rgba(20,8,60,.28)}
#teacher-dashboard .ts-topbar *{position:relative}

@media (max-width:1023px){
  #teacher-dashboard.ts-collapsed #teacher-sidebar{transform:translateY(-130%)!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important}
  #teacher-sidebar{z-index:60}
  /* ปุ่มห้องในหน้าเลือกห้อง: ตัวหนังสือไม่ตัด ลดขนาดให้พอดี */
  #teacher-room-selection .teacher-room-button,#teacher-room-selection .teacher-room-button *{white-space:nowrap}
  #teacher-room-selection .teacher-room-button{padding:.8rem .7rem!important}
  #teacher-room-selection .teacher-room-button .text-lg{font-size:.95rem!important}
  #teacher-room-selection .ts-room-meta,#teacher-room-selection .teacher-room-count{font-size:.68rem!important;margin-top:.1rem!important}
  #teacher-room-selection .teacher-room-group-title{font-size:.9rem}
  #teacher-room-selection .teacher-room-group-title .ss-open{font-size:.68rem!important;padding:.15rem .6rem!important;margin-right:6px!important}
  #teacher-create-room-open,#teacher-backup-all{float:none!important;margin:0 6px 8px 0!important;font-size:.72rem!important;padding:.3rem .8rem!important;min-height:34px!important}
  #teacher-room-selection h2{clear:both;font-size:.95rem!important}
  #teacher-room-selection p{font-size:.7rem!important}
  /* ตารางประวัติการเข้าดู: ไม่ตัดบรรทัด เลื่อนดูได้ */
  #teacher-viewlog-card{overflow-x:auto}
  #teacher-viewlog-card .overflow-x-auto{overflow-x:auto;-webkit-overflow-scrolling:touch}
  #teacher-viewlog-card .teacher-viewlog-table th,#teacher-viewlog-card .teacher-viewlog-table td{white-space:nowrap!important;font-size:.72rem;padding:.4rem .6rem}
  #teacher-viewlog-card h2{font-size:.95rem;white-space:nowrap}
  #teacher-viewlog-card select,#teacher-viewlog-card input,#teacher-viewlog-card button{font-size:.72rem!important;min-height:34px}
}

/* ===== หน้านักเรียน: ธีมมือถือ (student-ui) ===== */
body:not(.teacher-mode){background:#f5f3ff!important}
body:not(.teacher-mode) main{padding-top:5.5rem}
.su-hero{background:linear-gradient(160deg,#2e1065,#5b21b6);border-radius:28px;padding:22px 18px!important;margin-bottom:14px!important;box-shadow:0 8px 24px rgba(76,29,149,.22)}
.su-hero h1{color:#fff!important;font-size:1.3rem!important;font-weight:500!important}
.su-hero p{color:#ddd6fe!important}
body:not(.teacher-mode) [data-template-id="search-card"]{border-radius:22px!important;padding:18px!important;box-shadow:0 2px 12px rgba(76,29,149,.1)!important}
body:not(.teacher-mode) [data-template-id="search-card"] select,body:not(.teacher-mode) [data-template-id="search-card"] input{min-height:48px;border:1.5px solid #c4b5fd!important;border-radius:14px!important;font-size:15px}
body:not(.teacher-mode) [data-template-id="search-btn"]{min-height:50px;border-radius:14px!important;background:linear-gradient(90deg,#6d28d9,#7c3aed)!important;font-size:16px}
#results{gap:0}
#results>*{margin-bottom:14px}
#results .canva-card{border-radius:20px!important;padding:16px!important;box-shadow:0 2px 10px rgba(76,29,149,.08)!important}
#results h2{font-size:16px!important;font-weight:500!important;color:#3b0d86!important;margin:0 0 10px!important}
#results h2>svg,#results h2>i[data-lucide]{display:none!important}
#results h2::before{content:"";width:6px;height:18px;border-radius:3px;background:#7c3aed;display:inline-block;flex:none}
#info-card,[data-template-id="info-card"]{position:relative}
[data-template-id="info-card"] .w-10{width:54px!important;height:54px!important;border-radius:18px!important;background:linear-gradient(135deg,#7c3aed,#4c1d95)!important}
[data-template-id="info-card"] .w-10 svg{stroke:#fff!important}
#su-alert{display:none;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 14px;border:1.5px solid #fecaca;border-radius:20px;background:#fff;text-align:left;font:inherit;cursor:pointer;box-shadow:0 2px 10px rgba(76,29,149,.08)}
#su-alert.is-on{display:flex}
#su-alert b{display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border-radius:14px;background:#fee2e2;color:#991b1b;font-size:20px;font-weight:500}
#su-alert strong{display:block;font-weight:500;color:#991b1b;font-size:15px}
#su-alert span{display:block;font-size:13px;color:#5b5675}
#su-nav{display:none}
@media (max-width:767px){
  body.su-has-results:not(.teacher-mode) main{padding-bottom:7.5rem}
  body.su-has-results:not(.teacher-mode) #su-nav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -4px 16px rgba(76,29,149,.16);padding:6px 6px calc(8px + env(safe-area-inset-bottom))}
  #su-nav button{flex:1;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;background:transparent;border-radius:14px;font:inherit;font-size:12px;color:#5b5675;cursor:pointer}
  #su-nav button[aria-current="true"]{background:#ede9fe;color:#5b21b6}
  #su-nav svg{width:22px;height:22px}
  body.su-has-results:not(.teacher-mode) #contact-teacher{bottom:5.6rem!important}
  #pending-work-modal{align-items:flex-end!important;padding:0!important}
  #pending-work-modal>div{max-width:100%!important;border-radius:28px 28px 0 0!important}
}

/* ===== หน้านักเรียน: ให้ตรงแบบ (รอบ 2) ===== */
body:not(.teacher-mode) [data-template-id="top-navigation"]{left:0!important;transform:none!important;width:100%!important;max-width:none!important;border-radius:0 0 28px 28px!important;background:linear-gradient(90deg,#2e1065,#44198f)!important;padding:10px 14px 14px!important;box-shadow:0 4px 16px rgba(46,16,101,.3)!important;backdrop-filter:none}
body:not(.teacher-mode) [data-template-id="top-navigation"] .canva-button{color:#fff!important;background:transparent;min-height:44px}
body:not(.teacher-mode) [data-template-id="top-navigation"] .canva-button:hover{background:rgba(255,255,255,.14)!important}
body:not(.teacher-mode) [data-template-id="top-navigation"] #menu-button{background:#7c3aed!important;border:1px solid #a78bfa}
body:not(.teacher-mode) [data-template-id="top-navigation"] svg{stroke:#fff!important}
#main-menu{right:14px!important;top:68px!important;border-radius:20px!important}
#su-brand{display:none;flex:1;min-width:0;text-align:left;color:#fff;line-height:1.2;padding-left:4px}
#su-brand small{display:block;font-size:11px;font-weight:300;color:#ddd6fe}
#su-brand b{display:block;font-size:15px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.su-has-results:not(.teacher-mode) #su-brand{display:block}
body:not(.teacher-mode) main{padding-top:6.2rem}
/* หัวข้ออยู่ในการ์ดเดียวกับเนื้อหา */
#announcements-section,#online-exam-section,#materials-section,#assignment-section,#exam-section,#grade-section,#summary-section{background:#fff;border-radius:20px;padding:16px;box-shadow:0 2px 10px rgba(76,29,149,.08)}
#announcements-section:not(.hidden),#online-exam-section:not(.hidden),#materials-section:not(.hidden),#assignment-section:not(.hidden),#exam-section:not(.hidden),#grade-section:not(.hidden),#summary-section:not(.hidden){display:block}
#results #announcements-section .canva-card,#results #online-exam-section>.canva-card,#results #online-exam-list,#results #materials-list,#results #summary-section .canva-card,#results #exam-section .canva-card{background:transparent!important;box-shadow:none!important;padding:0!important;border-radius:0!important}
#results #grade-section{background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #f59e0b;text-align:center}
#results #grade-section .canva-card{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}
#results #grade-section h2{justify-content:center;color:#92400e!important}
/* ข้อสอบออนไลน์เป็นการ์ดย่อย */
#online-exam-list .oe-row{display:flex;flex-direction:column;gap:10px;background:#faf8ff;border:1px solid #ede9fe;border-radius:16px;padding:12px;margin-bottom:10px}
#online-exam-list .oe-row:last-child{margin-bottom:0}
#online-exam-list .oe-title{font-weight:500;font-size:15px;color:#1f1b2e;margin:0}
#online-exam-list .oe-meta{font-size:13px;color:#5b5675;margin:2px 0 0}
#online-exam-list .oe-right{display:flex;align-items:center;justify-content:space-between;gap:8px}
#online-exam-list .oe-start{min-height:46px;flex:1;border:0;border-radius:14px;background:linear-gradient(90deg,#6d28d9,#7c3aed);color:#fff;font:inherit;font-size:15px;cursor:pointer}
/* ชิปข้อมูลนักเรียน */
[data-template-id="info-card"] .flex-wrap span:nth-child(3){background:#e0e7ff!important;color:#3730a3!important}
[data-template-id="info-card"] .flex-wrap span{font-size:12px!important;padding:3px 12px!important}
#student-name{font-size:17px!important;font-weight:500!important}
/* การ์ดงานและสรุป */
#assignment-grid>*{border-radius:16px!important}
#progress-bar{background:linear-gradient(90deg,#a78bfa,#6d28d9)!important}
#exam-grid>*{border-radius:16px!important;background:#faf8ff;border:1px solid #ede9fe}

/* ===== หน้านักเรียน: ให้ตรงแบบ (รอบ 3) ===== */
#results:not(.hidden){display:flex;flex-direction:column}
#results>*{margin-top:0!important}
#results>[data-template-id="info-card"]{order:1}
#results>#su-alert{order:2}
#results>#announcements-section{order:3}
#results>#online-exam-section{order:4}
#results>#materials-section{order:5}
#results>#summary-section{order:6}
#results>#assignment-section{order:7}
#results>#grade-section{order:8}
#results>#exam-section{order:9}
#student-nickname{font-size:13px!important;color:#5b5675!important}
/* แท็บกรองงานและค้นหา */
.assignment-filter{display:flex;flex-direction:column;align-items:stretch;gap:10px;margin-bottom:12px}
.assignment-filter-tabs{display:flex;background:#ede9fe;border-radius:14px;padding:4px;gap:4px}
.assignment-filter-tabs button{flex:1;min-height:40px;border-radius:10px;font-size:14px;color:#5b21b6;padding:0}
.assignment-filter-tabs button.is-active{background:#7c3aed;color:#fff}
.assignment-filter input[type=search]{flex:none;width:100%;min-height:48px;border:1.5px solid #c4b5fd;border-radius:14px;padding:0 14px;font-size:15px}
/* การ์ดงาน */
#assignment-grid{display:flex!important;flex-direction:column;gap:10px;margin-bottom:12px!important}
#assignment-grid>[data-name]{display:flex;flex-direction:row!important;min-height:0!important;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:4px 8px;background:#faf8ff!important;border:1px solid #ede9fe!important;border-left-width:6px!important;border-radius:16px!important;padding:12px!important;box-shadow:none!important}
#assignment-grid>[data-name].border-green-500{border-left-color:#22c55e!important}
#assignment-grid>[data-name].border-red-500{border-left-color:#ef4444!important}
#assignment-grid>[data-name].border-yellow-500{border-left-color:#f59e0b!important}
#assignment-grid>[data-name]>p:first-child{flex:1;min-width:0;font-size:15px!important;font-weight:500}
#assignment-grid>[data-name] .assignment-status-bar{flex:none;display:inline-block;border-radius:999px;padding:3px 10px;font-size:12px;background:#fee2e2}
#assignment-grid>[data-name] .assignment-status-bar.text-green-700{background:#dcfce7;color:#166534!important}
#assignment-grid>[data-name] .assignment-status-bar.text-red-700{background:#fee2e2;color:#991b1b!important}
#assignment-grid>[data-name] .assignment-status-bar.text-yellow-700{background:#fef3c7;color:#92400e!important}
#assignment-grid>[data-name]>.assignment-due,#assignment-grid>[data-name]>.assignment-history{width:100%;margin:0;font-size:13px;color:#5b5675}
#due-calendar{margin-top:6px;padding:12px;border-radius:16px;background:#faf8ff;border:1px solid #ede9fe}
.dcal-day{min-height:44px;border-radius:12px}
/* สรุปความคืบหน้า */
#progress-text{font-size:30px!important;font-weight:500;color:#5b21b6!important;line-height:1.1;margin-top:10px!important}
#progress-bar{height:100%}
#summary-section .bg-gray-200{height:10px!important;background:#ede9fe!important}
/* คะแนนและเกรด */
#exam-grid{display:grid!important;grid-template-columns:1fr 1fr;gap:10px}
#exam-grid>:first-child{grid-column:1/-1;background:#ede9fe!important;border-color:#c4b5fd!important}
#exam-grid>*{padding:12px!important;text-align:left}
#grade-content>div{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;max-width:none!important}
#grade-content .text-3xl{font-size:56px!important;line-height:1.1;color:#78350f!important}

/* ===== หน้านักเรียน: จัดระเบียบ (รอบ 4) ===== */
body:not(.teacher-mode) [data-template-id="top-navigation"]{padding-left:max(14px,calc((100% - 42rem)/2 + 14px))!important;padding-right:max(14px,calc((100% - 42rem)/2 + 14px))!important}
body:not(.teacher-mode) #back-button,body:not(.teacher-mode) #back-button *,body:not(.teacher-mode) #home-button,body:not(.teacher-mode) #menu-button{color:#fff!important}
body:not(.teacher-mode) #search-form button[type="submit"]{background:linear-gradient(90deg,#6d28d9,#7c3aed)!important;color:#fff!important;border:0!important}
/* ลบกรอบซ้อนในการ์ด */
#results #announcements-content,#results #online-exam-list,#results #materials-list,#results #exam-grid,#results #summary-section>.canva-card,#results #exam-section>.canva-card,#results #online-exam-section>.canva-card,#results #announcements-section>.canva-card{border:0!important;box-shadow:none!important;background:transparent!important;padding:0!important;outline:0!important}
#announcements-content,#materials-list{font-size:14px;color:#5b5675}
/* ข้อสอบออนไลน์ */
#online-exam-list .oe-row{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px}
#online-exam-list .oe-info{margin:0!important;padding:0!important;width:100%;text-align:left}
#online-exam-list .oe-title,#online-exam-list .oe-meta{text-align:left!important;margin-left:0!important;padding-left:0!important}
#online-exam-list .oe-title{font-size:15px!important;line-height:1.4}
#online-exam-list .oe-right{display:flex!important;flex-direction:row;justify-content:flex-start!important;align-items:center;gap:8px;margin:0!important}
#online-exam-list .oe-badge{align-self:flex-start}
/* สรุป */
#progress-text{font-size:15px!important;font-weight:500!important;line-height:1.55;margin-top:10px!important;color:#4c1d95!important;text-align:center}
#summary-section .flex.justify-between{font-size:14px;margin-bottom:8px}
#summary-cards,.summary-cards{gap:8px}
/* เกรดและคะแนน */
#grade-content .text-3xl{font-size:48px!important}
#grade-content{gap:14px}
#grade-content>div>p:first-child{font-size:15px!important;color:#92400e!important}
#exam-grid>*{overflow-wrap:anywhere}
@media (max-width:420px){
  .su-hero h1{font-size:1.15rem!important}
  #exam-grid{grid-template-columns:1fr!important}
  #progress-text{font-size:14px!important}
  #grade-content .text-3xl{font-size:42px!important}
}

/* ===== หน้านักเรียน: ลำดับใหม่ + โทนม่วงเดียวกัน (รอบ 5) ===== */
#results>#summary-section{order:7}
#results>#assignment-section{order:6}
#results>#exam-section{order:8}
#results>#grade-section{order:9}
/* โทนม่วงหลัก #7c3aed / เข้ม #4c1d95 / อ่อน #ede9fe */
#results .text-purple-600,#results .text-purple-700,#results .text-purple-500{color:#6d28d9!important}
#results .score-compare-bar.is-mine{background:#7c3aed!important}
#results .assignment-filter-tabs button.is-active{background:#7c3aed!important}
#results .assignment-filter-tabs{background:#ede9fe!important}
#results .assignment-filter-tabs button{color:#5b21b6}
#results .assignment-filter input[type=search]:focus,body:not(.teacher-mode) #search-form :is(select,input):focus{outline:0;border-color:#7c3aed!important;box-shadow:0 0 0 3px rgba(124,58,237,.18)}
#results .dcal-head,#results .dcal-detail-head,#results .due-calendar-title{color:#4c1d95!important}
#results .dcal-head button{color:#6d28d9!important;border-color:#ddd6fe}
#results .dcal-day.in-range{background:#f5f3ff}
#results .dcal-detail{background:#f5f3ff}
#results .dcal-dot{background:#7c3aed}
#results .dcal-count{background:#7c3aed!important;color:#fff}
[data-template-id="info-card"] .flex-wrap span{background:#ede9fe!important;color:#5b21b6!important}
[data-template-id="info-card"] .flex-wrap span:nth-child(3){background:#ede9fe!important;color:#5b21b6!important}
#su-alert{border-color:#ddd6fe}
.website-stats .stats-card{border-top:3px solid #7c3aed!important;background:#f5f3ff!important;border-color:#ede9fe!important}
.website-stats .stats-number{color:#4c1d95!important}
.website-stats .stats-label{color:#5b5675!important}
.website-stats .stats-dot.is-active{background:#7c3aed}
.website-stats .stats-footer button{background:#ede9fe;color:#5b21b6}
#results #summary-section .progress-extra,#results .progress-extra{color:#4c1d95}
#online-exam-list .oe-start{background:linear-gradient(90deg,#6d28d9,#7c3aed)!important}
body:not(.teacher-mode) .studentPopup-ack{background:linear-gradient(90deg,#6d28d9,#7c3aed)!important}
body:not(.teacher-mode) .studentPopup-accent{background:linear-gradient(90deg,#7c3aed,#c084fc)!important}

/* ===== เมนูล่างนักเรียน: แบบแคปซูลลอย ===== */
@media (max-width:767px){
  body.su-has-results:not(.teacher-mode) #su-nav{left:14px!important;right:14px!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;border-radius:999px!important;padding:6px!important;gap:4px;background:rgba(255,255,255,.96);box-shadow:0 10px 28px rgba(46,16,101,.28),0 2px 6px rgba(46,16,101,.12)!important;border:1px solid #ede9fe;backdrop-filter:blur(8px)}
  #su-nav button{min-height:54px;border-radius:999px!important}
  #su-nav button[aria-current="true"]{background:linear-gradient(90deg,#6d28d9,#7c3aed)!important;color:#fff!important}
  body.su-has-results:not(.teacher-mode) main{padding-bottom:8.5rem}
  body.su-has-results:not(.teacher-mode) #contact-teacher{bottom:calc(5.9rem + env(safe-area-inset-bottom))!important}
}

/* ===== หน้านักเรียน: ตามแบบ 3 หน้า (เข้าสู่ระบบ / ปฏิทิน / งานที่ยังไม่ส่ง) ===== */
body:not(.teacher-mode){overflow-x:hidden}
/* 1) หน้าค้นหา */
.su-hero{width:100vw;margin-left:calc(50% - 50vw)!important;margin-top:-6.2rem!important;margin-bottom:0!important;border-radius:0 0 36px 36px!important;padding:6.6rem 22px 70px!important;background:linear-gradient(160deg,#2e1065,#5b21b6)!important;box-shadow:none!important;text-align:center}
.su-hero-icon{width:64px;height:64px;margin:0 auto 14px;border-radius:20px;background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center}
.su-hero-icon svg{width:34px;height:34px}
.su-hero h1{font-size:22px!important;font-weight:500!important;margin:0!important}
.su-hero p{font-size:14px!important;font-weight:300!important;margin:6px 0 0!important}
body:not(.su-has-results):not(.teacher-mode) [data-template-id="top-navigation"]{background:transparent!important;box-shadow:none!important}
body:not(.teacher-mode) [data-template-id="search-card"]{position:relative;margin-top:-44px!important;padding:16px!important}
body:not(.teacher-mode) [data-template-id="search-card"] label{font-size:14px!important;font-weight:400!important;color:#5b21b6!important;margin-bottom:4px}
body:not(.teacher-mode) #search-form{display:flex;flex-direction:column;gap:14px}
/* 2) ปฏิทิน */
#due-calendar{padding:16px!important;background:#fff!important;border:0!important;box-shadow:0 2px 10px rgba(76,29,149,.08)}
.due-calendar-title{display:flex!important;align-items:center;gap:8px;font-size:16px!important;font-weight:500!important;color:#3b0d86!important;margin:0 0 4px!important}
.due-calendar-title::before{content:"";width:6px;height:18px;border-radius:3px;background:#7c3aed;flex:none}
.dcal-title-text{flex:1}
.dcal-count{margin-left:0!important;width:30px;height:30px;font-size:14px!important;background:#7c3aed!important}
.dcal-head strong{font-weight:500;color:#4c1d95;font-size:15px}
.dcal-grid{gap:4px!important}
.dcal-dow{font-size:12px!important;color:#5b5675!important}
.dcal-day{min-height:44px!important;padding:4px 0!important;border-radius:12px!important;background:#faf8ff!important;border:1.5px solid transparent!important;color:#1f1b2e;font-size:14px!important}
.dcal-day.in-range{background:#faf8ff!important}
.dcal-day.has-pending{background:#fee2e2!important;color:#991b1b!important}
.dcal-day.has-done{background:#dcfce7!important;color:#166534!important}
.dcal-day.is-today{border-color:#7c3aed!important;box-shadow:inset 0 0 0 1px #7c3aed;font-weight:600!important}
.dcal-day.is-today::after{content:"";position:absolute;bottom:3px;width:14px;height:3px;border-radius:2px;background:#7c3aed}
.dcal-day.is-selected{background:#7c3aed!important;color:#fff!important;border-color:#7c3aed!important}
.dcal-day.is-selected::after{background:#fff}
.dcal-day.is-selected em{background:rgba(255,255,255,.92)!important}
.dcal-detail{margin-top:12px!important;padding:12px 14px!important;border-radius:16px!important;background:#f5f3ff!important;border:1px solid #ede9fe}
.dcal-detail-head{font-size:14px!important;font-weight:500!important;color:#1f1b2e!important}
/* 3) งานที่ยังไม่ส่ง (แผ่นล่าง) */
#pending-work-modal>div{border-radius:28px 28px 0 0;padding-top:10px}
#pending-work-modal>div::before{content:"";display:block;width:44px;height:5px;border-radius:3px;background:#c4b5fd;margin:0 auto 6px}
#pending-work-modal>div>div:first-child{border-bottom:0!important;padding:8px 18px 4px!important}
#pending-work-title{font-size:18px!important;font-weight:500!important;color:#1f1b2e!important}
#pending-work-close{width:44px!important;height:44px!important;background:#ede9fe!important;color:#5b21b6!important}
#pending-work-list{gap:10px!important;padding:12px 18px!important}
#pending-work-list>div{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:4px 8px;background:#faf8ff!important;border:1px solid #ede9fe!important;border-left:1px solid #ede9fe!important;border-radius:16px!important;padding:12px!important;box-shadow:none!important;position:relative}
#pending-work-list>div::after{content:"";width:100%;height:4px;border-radius:2px;background:#ef4444;margin-top:6px;order:9}
#pending-work-list .pending-work-name{flex:1;min-width:0;font-size:15px!important;font-weight:500!important;color:#1f1b2e!important}
#pending-work-list .pending-work-status{margin:0!important;padding:3px 10px!important;font-size:12px!important;font-weight:400!important;background:#fee2e2!important;color:#991b1b!important;flex:none}
#pending-work-list .pending-work-due{width:100%;font-size:13px;color:#5b5675}
#pending-work-list>div.pending-dark-card{background:#faf8ff!important}
#pending-work-total{text-align:center;font-weight:500;color:#991b1b;padding:0 18px 22px;margin:0;font-size:15px}

/* ===== แถบบนค้างตลอด + ปุ่มเข้าสู่ระบบครูแบบกะทัดรัด ===== */
html,body{overflow-x:clip}
body:not(.teacher-mode){overflow-x:clip!important}
body:not(.teacher-mode) [data-template-id="top-navigation"]{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;z-index:60!important;background:linear-gradient(90deg,#2e1065,#44198f)!important;box-shadow:0 4px 16px rgba(46,16,101,.3)!important;padding-top:calc(10px + env(safe-area-inset-top))!important}
body:not(.su-has-results):not(.teacher-mode) [data-template-id="top-navigation"]{background:linear-gradient(90deg,#2e1065,#44198f)!important;box-shadow:0 4px 16px rgba(46,16,101,.3)!important}
body:not(.teacher-mode) main{padding-top:calc(6.2rem + env(safe-area-inset-top))}
.su-hero{margin-top:calc(-6.2rem - env(safe-area-inset-top))!important;padding-top:calc(6.6rem + env(safe-area-inset-top))!important}
#main-menu{top:calc(68px + env(safe-area-inset-top))!important}
body .teacher-login-card{display:flex!important;align-items:center;gap:10px;width:calc(100% - 2rem);max-width:42rem;margin:6px auto 96px!important;padding:8px 8px 8px 12px!important;border-radius:999px!important;background:#fff!important;border:1px solid #ede9fe!important;box-shadow:0 2px 10px rgba(76,29,149,.08)!important;text-align:left!important}
body .teacher-login-card .teacher-login-icon{width:32px!important;height:32px!important;min-width:32px;margin:0!important;border-radius:50%!important;background:#ede9fe!important;color:#5b21b6!important;display:flex;align-items:center;justify-content:center}
body .teacher-login-card .teacher-login-icon svg{width:17px!important;height:17px!important}
body .teacher-login-card h3{flex:1;margin:0!important;font-size:14px!important;font-weight:400!important;color:#5b5675!important;white-space:nowrap}
body .teacher-login-card p{display:none!important}
body .teacher-login-card .teacher-login-open{width:auto!important;min-height:36px!important;margin:0!important;padding:0 14px!important;border-radius:999px!important;font-size:13px!important;font-weight:500!important;background:linear-gradient(90deg,#6d28d9,#7c3aed)!important;color:#fff!important;border:0!important;box-shadow:none!important;white-space:nowrap}
body .teacher-login-card .teacher-login-open svg{width:15px!important;height:15px!important}

/* ซ่อนการ์ดเข้าสู่ระบบครูเมื่อเปิดหน้าครู (กันช่องว่างด้านบน) */
body:has(#teacher-dashboard:not(.hidden)) .teacher-login-card,
body:has(#teacher-dashboard:not(.hidden)) #contact-teacher,
body:has(#teacher-dashboard:not(.hidden)) #su-nav{display:none!important}
body .teacher-login-card.hidden,body .teacher-login-card[hidden]{display:none!important}

/* ===== การ์ดข้อมูลช่วยนักเรียน ===== */
.su-info-card{order:2;background:#fff;border-radius:20px;padding:14px 16px;box-shadow:0 2px 10px rgba(76,29,149,.08)}
.su-info-card.su-row{display:flex;align-items:center;gap:12px}
.su-ic{width:52px;height:52px;flex:none;border-radius:16px;background:#ede9fe;color:#5b21b6;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.su-ic b{font-size:20px;font-weight:500}
.su-ic span{font-size:11px;margin-top:2px}
.su-ic.is-soon{background:#fef3c7;color:#92400e}
.su-ic.is-hot{background:#fee2e2;color:#991b1b}
.su-tx{min-width:0}
.su-tx small{display:block;font-size:12px;color:#5b5675}
.su-tx strong{display:block;font-size:15px;font-weight:500;color:#1f1b2e;overflow-wrap:anywhere}
.su-tx>span{display:block;font-size:13px;color:#5b5675}
.su-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.su-go{min-height:44px;padding:0 14px;border:1.5px solid #7c3aed;border-radius:12px;background:#fff;color:#5b21b6;font:inherit;font-size:13px;cursor:pointer;flex:none}
#su-today h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:16px;font-weight:500;color:#3b0d86}
#su-today h2::before{content:"";width:6px;height:18px;border-radius:3px;background:#7c3aed}
.su-n{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;border-radius:999px;background:#7c3aed;color:#fff;font-size:13px;font-weight:400}
.su-todo{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:48px;margin-bottom:8px;padding:8px 12px;border:1px solid #ede9fe;border-radius:14px;background:#faf8ff;font:inherit;font-size:14px;color:#1f1b2e;text-align:left;cursor:pointer}
.su-todo>span{flex:1;min-width:0;overflow-wrap:anywhere}
.su-todo em{flex:none;font-style:normal;font-size:12px;padding:3px 10px;border-radius:999px}
.su-todo em.rd{background:#fee2e2;color:#991b1b}.su-todo em.am{background:#fef3c7;color:#92400e}.su-todo em.pu{background:#ede9fe;color:#5b21b6}
.su-more{margin:0;font-size:13px;color:#5b5675;text-align:center}
#su-history{margin:12px 0 0;padding:8px 12px;border-radius:12px;background:#f5f3ff;color:#4c1d95;font-size:14px;text-align:center}
#su-history b{font-weight:500}
#su-nav button{position:relative}
.su-dot{position:absolute;top:6px;right:calc(50% - 20px);width:10px;height:10px;border-radius:50%;background:#ef4444;border:2px solid #fff}

/* ===== ปรับขนาดตัวหนังสือหน้านักเรียน + สีแท็บที่เลือก ===== */
#results .assignment-filter-tabs button.is-active{color:#fff!important}
#results .assignment-filter-tabs button{font-size:13px!important;min-height:38px}
#results h2{font-size:15px!important}
#results #grade-section h2::before{display:none!important}
#results #grade-section h2{justify-content:center}
#assignment-grid>[data-name]>p:first-child{font-size:14px!important}
#assignment-grid>[data-name] .assignment-status-bar{font-size:11px!important}
#assignment-grid>[data-name]>.assignment-due,#assignment-grid>[data-name]>.assignment-history{font-size:12px!important}
#online-exam-list .oe-title{font-size:14px!important}
#online-exam-list .oe-meta{font-size:12px!important}
#student-name{font-size:16px!important}
.assignment-filter input[type=search]{font-size:14px!important;min-height:44px}
#grade-content>div>p:first-child{font-size:14px!important}
#grade-content .text-3xl{font-size:40px!important}
#exam-grid p{font-size:13px}
#exam-grid .score-line,#exam-grid p.font-bold{font-size:1.35rem!important}
#progress-text{font-size:14px!important}
#su-history{font-size:13px}

/* ===== เมนูล่างนักเรียน: เล็กลง ~30% ===== */
@media (max-width:767px){
  body.su-has-results:not(.teacher-mode) #su-nav{left:50%!important;right:auto!important;transform:translateX(-50%);width:min(calc(100% - 28px),270px);bottom:calc(12px + env(safe-area-inset-bottom))!important;padding:4px!important;gap:2px}
  #su-nav button{min-height:38px!important;font-size:10px!important;gap:1px}
  #su-nav svg{width:16px!important;height:16px!important}
  .su-dot{top:3px;right:calc(50% - 16px);width:8px;height:8px}
  body.su-has-results:not(.teacher-mode) main{padding-bottom:6rem}
  body.su-has-results:not(.teacher-mode) #contact-teacher{bottom:calc(4.4rem + env(safe-area-inset-bottom))!important}
}

/* เมนูล่าง 5 ปุ่ม ขนาดใหญ่ขึ้น 10% */
#su-nav button[hidden]{display:none!important}
@media (max-width:767px){
  body.su-has-results:not(.teacher-mode) #su-nav{width:min(calc(100% - 20px),340px)}
  #su-nav button{min-height:42px!important;font-size:11px!important}
  #su-nav svg{width:18px!important;height:18px!important}
}

/* ===== หน้านักเรียน: ขนาดพอดี ตัวบาง ช่องว่างสม่ำเสมอ (รอบ 6) ===== */

/* ตัวหนาให้เหลือแค่ระดับกลาง */
body:not(.teacher-mode) :is(h1,h2,h3,h4,strong,b,th,.font-bold,.font-semibold,.font-extrabold),
body:not(.teacher-mode) :is(.stats-number,.room-stat-title,.subject-group-title,.due-badge,.due-calendar-date,.score-compare-value,.assignment-due.is-overdue,.progress-extra .is-soon,.progress-extra .is-overdue,.summary-stat strong,.dcal-day.is-today,#pending-work-total,.ex-q-no){font-weight:500!important}
body:not(.teacher-mode) #summary-cards *{font-weight:400!important}
body:not(.teacher-mode) #summary-cards strong,
body:not(.teacher-mode) #summary-cards .summary-stat strong{font-weight:500!important}

/* เอาขีดหน้าหัวข้อออก */
#results h2::before,.due-calendar-title::before,#su-today h2::before{content:none!important;display:none!important}

/* ขนาดตัวหนังสือ */
body:not(.teacher-mode) [data-template-id="main-title"]{font-size:20px!important;line-height:1.5}
body:not(.teacher-mode) #results h2,
body:not(.teacher-mode) .due-calendar-title{font-size:16px!important;line-height:1.5;margin:0 0 12px!important}
body:not(.teacher-mode) #progress-text{font-size:14px!important;font-weight:400!important;line-height:1.7;margin-top:12px!important}
body:not(.teacher-mode) .progress-extra{font-size:13px;line-height:1.7;margin-top:12px}
body:not(.teacher-mode) #summary-cards strong{font-size:26px!important;line-height:1.3}
body:not(.teacher-mode) .stats-number{font-size:24px!important}
body:not(.teacher-mode) .stats-label{font-size:12px}

/* ช่องว่าง */
body:not(.teacher-mode) #results>*{margin-bottom:16px!important}
body:not(.teacher-mode) #results .canva-card,
body:not(.teacher-mode) :is(#announcements-section,#online-exam-section,#materials-section,#assignment-section,#exam-section,#grade-section,#summary-section,#due-calendar){padding:20px!important;border-radius:18px!important}
/* การ์ดที่ซ้อนอยู่ข้างใน ไม่ต้องเว้นซ้ำ */
body:not(.teacher-mode) #results :is(#announcements-section,#online-exam-section,#materials-section,#exam-section,#grade-section,#summary-section)>.canva-card{padding:0!important}
body:not(.teacher-mode) #summary-cards{gap:10px;margin-top:16px}
body:not(.teacher-mode) #assignment-grid>[data-name]{padding:14px!important;row-gap:6px}

/* เมนูล่าง: ให้ขึ้นบน iPad และโน้ตบุ๊กด้วย */
@media (min-width:768px){
  body.su-has-results:not(.teacher-mode) main{padding-bottom:7rem}
  body.su-has-results:not(.teacher-mode) #su-nav{display:flex;position:fixed;left:50%;transform:translateX(-50%);width:420px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:55;gap:4px;padding:6px;background:rgba(255,255,255,.96);border:1px solid #ede9fe;border-radius:999px;box-shadow:0 10px 28px rgba(46,16,101,.22);backdrop-filter:blur(8px)}
  #su-nav button{flex:1;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;background:transparent;border-radius:999px;font:inherit;font-size:12px;color:#5b5675;cursor:pointer}
  #su-nav button:hover{background:#f5f3ff}
  #su-nav button[aria-current="true"]{background:linear-gradient(90deg,#6d28d9,#7c3aed);color:#fff}
  #su-nav button[hidden]{display:none}
  #su-nav svg{width:20px;height:20px}
  body.su-has-results:not(.teacher-mode) #contact-teacher{bottom:calc(5.8rem + env(safe-area-inset-bottom))!important}
}

/* ===== รอบ 7: ฟอร์ม เมนูข้าง และจอ iPad/โน้ตบุ๊ก ===== */

/* ฟอร์มค้นหา: เดิมเว้นซ้อนกันสองชั้น (space-y + gap) */
body:not(.teacher-mode) #search-form{gap:12px!important}
body:not(.teacher-mode) #search-form>*{margin:0!important}
body:not(.teacher-mode) #search-form label{margin:0 0 4px!important;line-height:1.5}
body:not(.teacher-mode) #search-form :is(select,input){min-height:44px!important;height:44px;padding-top:0!important;padding-bottom:0!important}
body:not(.teacher-mode) [data-template-id="search-btn"]{min-height:46px!important;margin-top:4px!important}

/* กดเมนูแล้วหัวข้อไม่ถูกแถบบนบัง */
body:not(.teacher-mode) :is(#info-card,[data-template-id="info-card"],#announcements-section,#online-exam-section,#materials-section,#assignment-section,#exam-section,#grade-section,#summary-section){scroll-margin-top:calc(92px + env(safe-area-inset-top))}
body:not(.teacher-mode) .website-stats h2,body:not(.teacher-mode) .website-stats h3{font-weight:500!important}

/* เมนูข้าง */
body:not(.teacher-mode) #main-menu{top:100%!important;right:8px!important;margin-top:8px;width:min(300px,calc(100vw - 16px))!important;max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px - env(safe-area-inset-top));overflow-y:auto;overscroll-behavior:contain;padding:10px!important;border-radius:18px!important;text-align:left}
body:not(.teacher-mode) #main-menu button:not(.hidden){display:flex!important;align-items:center;gap:12px;width:100%;min-height:42px;margin:0;padding:8px 12px!important;border-radius:12px!important;font-size:14px!important;font-weight:400!important}
body:not(.teacher-mode) #main-menu button svg{width:18px;height:18px;flex:none;stroke:currentColor!important}
body:not(.teacher-mode) #main-menu .menu-badge:not(.hidden){margin-left:auto}
body:not(.teacher-mode) #main-menu :is(#result-menu-items,#stats-submenu){margin:0!important;padding:0!important;border-left:0!important}
body:not(.teacher-mode) #main-menu #result-menu-items{border-top:0!important}
#main-menu .menu-group{margin:8px 0 2px;padding:10px 12px 0;border-top:1px solid #ede9fe;font-size:12px;color:#8b86a3}

/* iPad และโน้ตบุ๊ก */
@media (min-width:768px){
  body:not(.teacher-mode) main{max-width:40rem!important}
  body:not(.teacher-mode) [data-template-id="top-navigation"]{padding-left:max(16px,calc((100% - 40rem)/2 + 16px))!important;padding-right:max(16px,calc((100% - 40rem)/2 + 16px))!important;border-radius:0 0 20px 20px!important}
  body:not(.teacher-mode) #main-menu{right:max(16px,calc((100% - 40rem)/2 + 16px))!important}
  body:not(.teacher-mode) .su-hero-icon{width:52px;height:52px;margin-bottom:10px}
  body:not(.teacher-mode) .su-hero{padding-bottom:60px!important}
  body .teacher-login-card{max-width:38rem;margin-bottom:24px!important}
  body:not(.teacher-mode) #contact-teacher{transform:scale(.88);transform-origin:bottom right}
}

/* ===== รอบ 8: การ์ดสรุปการส่งงานเล็กลง ===== */
body:not(.teacher-mode) #results #summary-section{padding:14px!important;width:100%;max-width:30rem;align-self:center}
body:not(.teacher-mode) #summary-section h2{margin-bottom:8px!important;font-size:15px!important}
body:not(.teacher-mode) #summary-section .flex.justify-between,
body:not(.teacher-mode) #summary-section .flex.justify-between *{font-size:13px!important;margin-bottom:4px}
body:not(.teacher-mode) #summary-section .bg-gray-200{height:7px!important}
body:not(.teacher-mode) #summary-section #progress-text{font-size:12.5px!important;line-height:1.6;margin-top:8px!important}
body:not(.teacher-mode) #summary-section #summary-cards{gap:8px;margin-top:10px}
body:not(.teacher-mode) #summary-section #summary-cards>*{padding:8px 4px!important;border-radius:12px!important;min-height:0!important}
body:not(.teacher-mode) #summary-section #summary-cards strong{font-size:21px!important;line-height:1.2}
body:not(.teacher-mode) #summary-section #summary-cards span{font-size:12px!important;line-height:1.4}
body:not(.teacher-mode) #summary-section #summary-cards small{font-size:10.5px!important;line-height:1.3}
body:not(.teacher-mode) #summary-section .progress-extra{font-size:12px!important;line-height:1.6;margin-top:8px}
body:not(.teacher-mode) #summary-section .progress-extra *{font-size:12px!important}
body:not(.teacher-mode) #summary-section #su-history{font-size:12px!important;margin-top:8px;padding:6px 10px}

/* ===== รอบ 9: ลำดับการ์ด / การ์ดสรุปเต็มความกว้าง / ป๊อปอัปงานค้างเป็นแผ่นล่าง ===== */
#results>#materials-section{order:8}
#results>#exam-section{order:9}
#results>#grade-section{order:10}
body:not(.teacher-mode) #results #summary-section{max-width:none!important;align-self:stretch!important}

#pending-work-modal{align-items:flex-end!important;padding:0!important}
#pending-work-modal>div{width:100%;max-width:40rem!important;margin:0 auto!important;border-radius:28px 28px 0 0!important;touch-action:none;will-change:transform}
#pending-work-modal>div::before{cursor:grab}
#pending-work-list{touch-action:pan-y;overscroll-behavior:contain}
#pending-work-modal.su-dragging>div{transition:none!important;cursor:grabbing;user-select:none}
#pending-work-modal>div.su-snap{transition:transform .22s ease}

/* ===== รอบ 10: วงแหวน / ป้ายสถานะ / ไอคอนหัวข้อ / แอนิเมชัน / แถบบน ===== */
@property --p{syntax:'<number>';inherits:false;initial-value:0}

/* 1) วงแหวนความคืบหน้า */
body:not(.teacher-mode) #summary-section .bg-gray-200{display:none!important}
.su-ring{--p:0;width:116px;height:116px;margin:10px auto 4px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#7c3aed calc(var(--p)*1%),#ede9fe 0);transition:--p .9s ease}
.su-ring-in{width:92px;height:92px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2}
.su-ring-in b{font-size:24px;font-weight:500;color:#4c1d95}
.su-ring-in span{font-size:11px;color:#8b86a3}

/* 2) ป้ายสถานะโทนเดียวกัน: ปกติ ม่วง / ใกล้ถึง ส้ม / เกินกำหนด แดง / ส่งแล้ว เขียว */
.due-badge{background:#ede9fe!important;color:#5b21b6!important;font-weight:400!important}
.due-badge.is-soon{background:#fef3c7!important;color:#92400e!important}
.due-badge.is-overdue{background:#fee2e2!important;color:#991b1b!important}
.due-badge.is-done{background:#dcfce7!important;color:#166534!important}
.su-left{display:inline-block;margin-left:6px;padding:2px 9px;border-radius:999px;font-size:11px;line-height:1.5;font-weight:400;background:#ede9fe;color:#5b21b6;white-space:nowrap}
.su-left.is-soon{background:#fef3c7;color:#92400e}
.su-left.is-overdue{background:#fee2e2;color:#991b1b}

/* 3) ไอคอนหัวข้อเหมือนกันทุกส่วน */
body:not(.teacher-mode) #results h2>svg,body:not(.teacher-mode) #results h2>i{width:18px!important;height:18px!important;box-sizing:content-box;padding:6px;border-radius:10px;background:#f3efff;color:#6d28d9!important;stroke:#6d28d9!important;stroke-width:1.8;flex:none}
body:not(.teacher-mode) #results h2{display:flex;align-items:center;gap:10px!important}

/* 4) การ์ดค่อย ๆ เลื่อนขึ้น + กดปุ่มแล้วยุบเบา ๆ */
@keyframes suUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
body:not(.teacher-mode) #results:not(.hidden)>*{animation:suUp .45s ease backwards}
body:not(.teacher-mode) #results:not(.hidden)>:nth-child(2){animation-delay:.04s}
body:not(.teacher-mode) #results:not(.hidden)>:nth-child(3){animation-delay:.08s}
body:not(.teacher-mode) #results:not(.hidden)>:nth-child(4){animation-delay:.12s}
body:not(.teacher-mode) #results:not(.hidden)>:nth-child(5){animation-delay:.16s}
body:not(.teacher-mode) #results:not(.hidden)>:nth-child(n+6){animation-delay:.2s}
body:not(.teacher-mode) :is(button,.canva-button,.su-go,.su-todo,[data-template-id="search-btn"]){transition:transform .12s ease,background-color .15s ease}
body:not(.teacher-mode) :is(button,.canva-button,.su-go,.su-todo,[data-template-id="search-btn"]):active{transform:scale(.97)}
@media (prefers-reduced-motion:reduce){
  body:not(.teacher-mode) #results:not(.hidden)>*{animation:none}
  body:not(.teacher-mode) :is(button,.canva-button):active{transform:none}
  .su-ring{transition:none}
}

/* 5) แถบบนซ่อนตอนเลื่อนลง */
body:not(.teacher-mode) [data-template-id="top-navigation"]{transition:transform .25s ease!important}
body:not(.teacher-mode) [data-template-id="top-navigation"].su-nav-hidden{transform:translateY(-115%)!important}

/* รอบ 11: เอาเครื่องหมาย X ในป๊อปอัปงานยังไม่ส่งออก (ปัดลง หรือแตะพื้นหลังเพื่อปิด) */
#pending-work-close{display:none!important}

/* ===== รอบ 12: จัดกลุ่มเนื้อหาให้ตรงกับเมนู ===== */
/* ของฉัน: ข้อมูลนักเรียน, ประกาศ | งานและเอกสาร: งาน, สรุปการส่งงาน, เอกสาร | ผลการเรียน: สอบออนไลน์, คะแนนสอบ, เกรด */
#results>.su-grp[data-g="1"]{order:0}
#results>[data-template-id="info-card"]{order:1}
#results>#su-alert{order:2}
#results>#announcements-section{order:3}
#results>.su-grp[data-g="2"]{order:4}
#results>#assignment-section{order:5}
#results>#summary-section{order:6}
#results>#materials-section{order:7}
#results>.su-grp[data-g="3"]{order:8}
#results>#online-exam-section{order:9}
#results>#exam-section{order:10}
#results>#grade-section{order:11}

.su-grp{display:none}
#results:not(.hidden)>.su-grp[data-g="1"]{display:flex}
#results:has(#assignment-section:not(.hidden),#summary-section:not(.hidden),#materials-section:not(.hidden))>.su-grp[data-g="2"],
#results:has(#online-exam-section:not(.hidden),#exam-section:not(.hidden),#grade-section:not(.hidden))>.su-grp[data-g="3"]{display:flex}
body:not(.teacher-mode) #results>.su-grp{align-items:center;gap:12px;margin:10px 4px 12px!important;font-size:13px;line-height:1.4;color:#7c7596;letter-spacing:.02em}
body:not(.teacher-mode) #results>.su-grp::after{content:"";flex:1;height:1px;background:#e4defa}
body:not(.teacher-mode) #results>.su-grp[data-g="2"],
body:not(.teacher-mode) #results>.su-grp[data-g="3"]{margin-top:22px!important}

/* ===== รอบ 13: เมนูข้างเรียงตามหน้าเนื้อหา / หน้ากำลังค้นหา / หน้าว่าง ===== */
#main-menu #result-menu-items:not(.hidden){display:flex!important;flex-direction:column}
#main-menu .menu-group[data-g="1"]{order:0;border-top:0;margin-top:0;padding-top:4px}
#main-menu [data-section="info-card"]{order:1}
#main-menu [data-section="announcements-section"]{order:2}
#main-menu .menu-group[data-g="2"]{order:3}
#main-menu #result-menu-items [data-filter="all"]{order:4}
#main-menu #pending-work-menu-item{order:5}
#main-menu #done-work-menu-item{order:6}
#main-menu [data-section="summary-section"]{order:7}
#main-menu #materials-menu-item{order:8}
#main-menu .menu-group[data-g="3"]{order:9}
#main-menu #online-exam-menu-item{order:10}
#main-menu [data-section="exam-section"]{order:11}
#main-menu [data-section="grade-section"]{order:12}
#main-menu [data-section="all"]{order:13}

/* กำลังค้นหา: กรอบการ์ดจางกะพริบ */
.su-skel{display:flex;flex-direction:column;gap:12px;max-width:40rem;margin:0 auto 14px}
.su-skel-card{border-radius:18px;background:linear-gradient(90deg,#efeafb 25%,#faf8ff 50%,#efeafb 75%);background-size:200% 100%;animation:suShim 1.4s ease-in-out infinite}
@keyframes suShim{from{background-position:200% 0}to{background-position:-200% 0}}
#loading p{font-size:14px}
#su-slow{margin-top:14px}
#su-slow p{color:#7c7596;margin-bottom:10px}
#su-retry{min-height:42px;padding:0 22px;border-radius:999px;border:1px solid #c4b5fd;background:#f5f3ff;color:#5b21b6;font-size:14px;font-weight:400}
@media (prefers-reduced-motion:reduce){.su-skel-card{animation:none}}

/* หน้าว่างแบบสุภาพ */
.su-empty{display:flex!important;flex-direction:column;align-items:center;gap:4px;padding:18px 8px!important;text-align:center;font-style:normal!important;color:#8b86a3}
.su-empty-ic{display:grid;place-items:center;width:44px;height:44px;margin-bottom:6px;border-radius:14px;background:#f3efff;color:#7c3aed}
.su-empty-ic svg,.su-empty-ic i{width:22px;height:22px;stroke:#7c3aed}
.su-empty-t{font-size:14px;color:#5b5675;font-weight:400}
.su-empty-s{font-size:12px;color:#8b86a3}

/* หัวกลุ่ม (ข้อมูลของฉัน / งานและเอกสาร / ผลการเรียน) แสดงเฉพาะตอนกด "หน้าหลัก" หรือ "แสดงทั้งหมด" */
#results:has([data-template-id="info-card"].hidden)>.su-grp{display:none!important}

/* สรุปการส่งงาน: วงกลมอยู่ซ้าย การ์ด ส่งแล้ว/ส่งช้า/ยังไม่ส่ง เรียงลงฝั่งขวาสูงเท่ากัน */
body:not(.teacher-mode) #summary-section [data-template-id="summary-card"]{display:grid!important;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center}
body:not(.teacher-mode) #summary-section [data-template-id="summary-card"]>.flex.justify-between{grid-column:1/-1;grid-row:1}
body:not(.teacher-mode) #summary-section .su-ring{grid-column:1;grid-row:2;margin:6px 0!important;width:124px;height:124px}
body:not(.teacher-mode) #summary-section .su-ring-in{width:98px;height:98px}
body:not(.teacher-mode) #summary-section #summary-cards{grid-column:2;grid-row:2;display:grid!important;grid-template-columns:1fr!important;grid-auto-rows:1fr;gap:8px!important;margin:6px 0!important}
body:not(.teacher-mode) #summary-section #summary-cards>*{display:flex!important;align-items:center;justify-content:center;gap:6px;text-align:center;padding:8px 6px!important}
body:not(.teacher-mode) #summary-section #summary-cards strong{font-size:20px!important;line-height:1.2}
body:not(.teacher-mode) #summary-section #summary-cards span,body:not(.teacher-mode) #summary-section #summary-cards small{font-size:12px!important;margin:0!important}
body:not(.teacher-mode) #summary-section #progress-text{grid-column:1/-1;grid-row:3}
body:not(.teacher-mode) #summary-section #progress-extra{grid-column:1/-1;grid-row:4}
body:not(.teacher-mode) #summary-section #su-history{grid-column:1/-1;grid-row:5}

/* มือถือ (ครู): แถบเมนูชิดแถบบนไม่เหลือช่องว่าง + ตารางไม่ตัดบรรทัด เลื่อนดูด้านข้างได้ */
@media (max-width:1023px){
  #teacher-dashboard .ts-topbar{height:var(--ts-top)!important;min-height:0!important;box-sizing:border-box}
  #teacher-dashboard #teacher-sidebar{top:calc(var(--ts-top) - 1px)!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;margin:0!important;border-radius:0 0 22px 22px!important;padding-top:2px!important}
  #teacher-dashboard.has-sidebar > div,#teacher-dashboard.ts-collapsed.has-sidebar > div{margin-top:calc(var(--ts-top) + var(--ts-strip) + 6px)}
  #teacher-dashboard.ts-collapsed.has-sidebar > div{margin-top:calc(var(--ts-top) + 6px)}
}
#teacher-dashboard .ts-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
#teacher-dashboard .ts-table{width:100%;min-width:max-content}
#teacher-dashboard .ts-table th,#teacher-dashboard .ts-table td{white-space:nowrap!important}
#teacher-dashboard .ts-table td:first-child{padding-right:1rem}

/* แก้จากการทดสอบในเบราว์เซอร์จริง: การ์ดสรุปเรียงตัวเลข-ชื่อ-หน่วยในบรรทัดเดียว */
body:not(.teacher-mode) #summary-section #summary-cards>*{flex-direction:row!important;flex-wrap:nowrap!important;align-items:baseline!important;white-space:nowrap;min-height:0!important}
body:not(.teacher-mode) #summary-section #summary-cards>*>*{display:inline!important;margin:0!important;line-height:1.2}
/* แถบสีซ้ายของการ์ดงาน: ใช้เงาด้านในแทนเส้นขอบหนา เพื่อไม่ให้ขอบโค้งเป็นรูปเสี้ยว */
#assignment-grid>[data-name]{border-left-width:1px!important;box-shadow:inset 6px 0 0 #ef4444!important;padding-left:18px!important}
#assignment-grid>[data-name].border-green-500{box-shadow:inset 6px 0 0 #22c55e!important}
#assignment-grid>[data-name].border-yellow-500{box-shadow:inset 6px 0 0 #f59e0b!important}
#assignment-grid>[data-name].border-red-500{box-shadow:inset 6px 0 0 #ef4444!important}
#assignment-grid>[data-name],#assignment-grid>[data-name].border-green-500,#assignment-grid>[data-name].border-red-500,#assignment-grid>[data-name].border-yellow-500{border-left-color:#ede9fe!important}

/* ตัวเลขคะแนนสอบใหญ่ขึ้น 10% (21.6px -> 23.76px) */
#exam-grid .score-line,#exam-grid p.font-bold{font-size:1.485rem!important}
/* เกรด: ไม่เพิ่มขนาด แต่ให้หนาขึ้นอีกนิด (ฟอนต์มีแค่ปกติ/หนา จึงใช้เส้นขอบบางๆ ช่วย) */
#grade-content .text-3xl{-webkit-text-stroke:.9px currentColor;paint-order:stroke fill}
#grade-content>div>p:first-child{-webkit-text-stroke:.35px currentColor}

/* ==========================================
   หน้าครูบนมือถือเท่านั้น (จอกว้างไม่เกิน 1023px)
   - ปุ่มออกจากระบบบนแถบบน
   - หน้าสถิติเชิงลึก / ตรวจสอบสำหรับครู / ข้อสอบออนไลน์ ใช้ขนาดตัวอักษรชุดเดียวกับหน้าแรก
   - ไม่ตัดบรรทัด: หัวข้อ ป้าย ปุ่ม ตาราง เลื่อนแนวนอนแทน
   ========================================== */
.ts-top-logout{display:none}
@media (max-width:1023px){
  #teacher-dashboard .ts-top-logout{display:inline-flex;align-items:center;flex:none;margin-left:auto;min-height:34px;padding:.15rem .8rem;border-radius:999px;border:1.5px solid rgba(255,255,255,.45);background:rgba(255,255,255,.12);color:#fff;font:400 .78rem 'AppFont',sans-serif;white-space:nowrap;cursor:pointer}
  #teacher-dashboard .ts-top-logout:active{background:rgba(255,255,255,.28)}
  #teacher-dashboard .ts-topbar-title{flex:0 1 auto;margin-right:.3rem}
  #teacher-sidebar>.ts-foot{display:none!important}

  /* ชุดขนาดเดียวกับหน้าแรก: หัวข้อ 14.4px / เนื้อหา 11.52px / รอง 10.56px */
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(p,span,li,td,th,label,small,strong,div,summary,a,b,i,em,dt,dd,button){font-size:11.52px!important;line-height:1.5!important}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(h1,h2,h3,h4){font-size:14.4px!important;font-weight:600!important;line-height:1.35!important;white-space:nowrap}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(button,.teacher-tool-button,.tex-btn,th,small,.analytics-note,.analytics-note-block,.tt-sub,.tt-note,.tt-badge,.tex-hint,.tex-meta,.tex-chip,.tex-empty,.class-empty,[class*="note"],[class*="badge"],[class*="hint"]){font-size:10.56px!important}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(summary strong,.analytics-heading,.tex-title,.tex-block-head h3){font-size:14.4px!important}

  /* ไม่ตัดบรรทัด */
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(summary,summary *,button,th,td,.tt-name,.tt-badge,.work-rate-title,.work-rate-value,.analytics-back){white-space:nowrap!important}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(table,.analytics-table,.tex-table,.tex-sum-table){min-width:max-content;width:auto!important}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(.analytics-table-wrap,.tex-table-wrap,.tt-list,.tt-body,details,summary){overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(.teacher-card-head,.tex-block-head,.tt-head){flex-wrap:wrap!important;gap:.5rem .8rem;align-items:center}
  #teacher-dashboard :is(#teacher-review-card,#teacher-exam-panel) :is(.teacher-card-head,.tt-head)>*{min-width:0}
  #teacher-dashboard :is(#teacher-analytics-card,#teacher-review-card,#teacher-exam-panel) :is(.analytics-table,.tex-table) :is(th,td){padding:.55rem .7rem}
  #teacher-dashboard #teacher-analytics-card .work-rate-row{flex-wrap:nowrap}
}
@media (max-width:480px){
  #teacher-dashboard .ts-topbar-brand{display:none!important}
  #teacher-dashboard .ts-topbar-title{border-left:0!important;padding-left:.2rem;flex:1 1 auto;margin-right:0}
}
@media (max-width:1023px){
  #teacher-dashboard :is(.tt-sub,.tex-empty,.teacher-card-head p,.tt-note){text-wrap:balance}
}

/* หน้าข้อสอบของครู (มือถือ): ช่องติ๊กอยู่แถวเดียวกับข้อความ และรายการไม่ตัดบรรทัด */
@media (max-width:1023px){
  #teacher-exam-panel .tex-check{flex-direction:row!important;align-items:center!important;gap:.6rem!important}
  #teacher-exam-panel .tex-check input[type=checkbox]{width:20px!important;height:20px;flex:none;margin:0}
  #teacher-dashboard #teacher-exam-panel .tex-title{font-size:12.5px!important;font-weight:600!important;color:#2e1065!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  #teacher-dashboard #teacher-exam-panel .tex-info{min-width:0}
  #teacher-dashboard #teacher-exam-panel .tex-meta{white-space:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%}
  #teacher-dashboard #teacher-exam-panel .tex-actions{flex-wrap:wrap!important;gap:.4rem}
  #teacher-dashboard #teacher-exam-panel .tex-actions .tex-btn{flex:none;padding:.35rem .75rem;white-space:nowrap}
}

/* ประวัติการเข้าดูของนักเรียน (มือถือ): ขนาดเท่าหน้าอื่น ตารางไม่ตัดบรรทัด */
@media (max-width:1023px){
  #teacher-dashboard #teacher-viewlog-card h2{font-size:14.4px!important;font-weight:600!important;white-space:nowrap}
  #teacher-dashboard #teacher-viewlog-card :is(p,span,td,th,button,select,input,label){font-size:11.52px!important}
  #teacher-dashboard #teacher-viewlog-card :is(th,td,button){white-space:nowrap!important}
  #teacher-dashboard #teacher-viewlog-card :is(th,td){padding:.5rem .7rem}
  #teacher-dashboard #teacher-viewlog-card table{min-width:max-content}
  #teacher-dashboard #teacher-viewlog-card :is(select,input){min-height:38px;padding:.3rem .7rem}
}
@media (max-width:1023px){
  #teacher-dashboard #teacher-viewlog-card td button{min-height:30px;padding:.2rem .7rem}
}
@media (max-width:1023px){
  .oe-dialog.tex-grade table{display:block;overflow-x:auto;max-width:100%;white-space:nowrap;scrollbar-width:none}
  .oe-dialog.tex-grade :is(th,td){white-space:nowrap!important;font-size:11.5px!important;padding:.45rem .6rem}
}

/* ป้ายผ่าน/ไม่ผ่านในช่องคะแนนสอบของนักเรียน (แสดงเฉพาะช่องที่ครูติ๊กไว้) */
#exam-grid .score-pass{display:flex;align-items:center;flex-wrap:wrap;gap:.35rem .6rem;margin-top:.35rem}
#exam-grid .score-pass-tag{display:inline-flex;align-items:center;padding:.1rem .7rem;border-radius:999px;font-weight:600;font-size:.8rem;line-height:1.5}
#exam-grid .score-pass.is-pass .score-pass-tag{background:#dcfce7;color:#166534}
#exam-grid .score-pass.is-fail .score-pass-tag{background:#fee2e2;color:#991b1b}
#exam-grid .score-pass-need{font-size:.72rem;color:#6b7280;white-space:nowrap}

/* ===== กล่องโต้ตอบและเมนูเลือกของระบบ (app-ui.js) ===== */
body.au-lock{overflow:hidden}
.au-overlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(46,16,101,.42);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .14s ease;font-family:'AppFont',sans-serif}
.au-overlay.is-in{opacity:1}
.au-overlay.is-out{opacity:0}
.au-dialog{box-sizing:border-box;width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:22px;padding:1.3rem 1.3rem 1.1rem;box-shadow:0 24px 60px rgba(46,16,101,.35);transform:translateY(8px) scale(.98);transition:transform .16s ease;color:#1f1b2e}
.au-overlay.is-in .au-dialog{transform:none}
.au-dialog.au-wide{max-width:520px}
.au-title{margin:0 0 .25rem;font-size:1.05rem;font-weight:600;color:#2e1065;line-height:1.35}
.au-sub{margin:0 0 .8rem;font-size:.8rem;color:#6b6880;line-height:1.5}
.au-body{margin-top:.6rem}
.au-text{margin:0 0 .35rem;font-size:.88rem;line-height:1.6;color:#3b3752}
.au-label{display:block;margin:0 0 .3rem;font-size:.8rem;color:#5b21b6;font-weight:500}
.au-input{box-sizing:border-box;width:100%;min-height:46px;padding:.55rem .85rem;border:1.5px solid #c4b5fd;border-radius:.85rem;background:#fff;font:inherit;font-size:16px;color:#1f1b2e;outline:0;transition:border-color .12s,box-shadow .12s}
textarea.au-input{resize:vertical;line-height:1.5}
.au-input:focus{border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.18)}
.au-msg{min-height:0;margin:.5rem 0 0;font-size:.78rem;color:#15803d}
.au-msg:empty{display:none}
.au-msg.is-bad{color:#b91c1c}
.au-actions{display:flex;justify-content:flex-end;gap:.6rem;margin-top:1rem}
.au-btn{min-height:44px;padding:0 1.3rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#4c1d95;font:inherit;font-size:.9rem;cursor:pointer;white-space:nowrap;transition:background .12s,opacity .12s}
.au-btn:hover{background:#f5f3ff}
.au-btn.is-primary{border-color:#6d28d9;background:linear-gradient(135deg,#7c3aed,#5b21b6);color:#fff}
.au-btn.is-primary:hover{opacity:.92}
.au-btn.is-danger{border-color:#dc2626;background:#dc2626;color:#fff}
.au-btn:disabled{opacity:.55;cursor:default}
.au-dialog.is-busy{pointer-events:none}
@media (max-width:640px){
  .au-overlay{align-items:flex-end;padding:0}
  .au-dialog{max-width:none;border-radius:22px 22px 0 0;padding-bottom:calc(1.1rem + env(safe-area-inset-bottom));max-height:88vh}
  .au-actions .au-btn{flex:1 1 0}
}
/* รายการของเมนูเลือก */
.au-list{position:fixed;z-index:10001;box-sizing:border-box;overflow-y:auto;padding:.35rem;background:#fff;border:1.5px solid #ddd6fe;border-radius:16px;box-shadow:0 18px 40px rgba(46,16,101,.22);font-family:'AppFont',sans-serif;animation:au-pop .12s ease}
@keyframes au-pop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.au-list.is-up{animation-name:au-pop-up}
@keyframes au-pop-up{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.au-item{display:flex;align-items:center;justify-content:space-between;gap:.6rem;width:100%;min-height:42px;padding:.45rem .8rem;border:0;border-radius:11px;background:transparent;color:#2b2540;font:inherit;font-size:.92rem;text-align:left;cursor:pointer}
.au-item:hover,.au-item.is-active{background:#f1ecff}
.au-item.is-selected{color:#5b21b6;font-weight:600;background:#f5f3ff}
.au-item:disabled{opacity:.45;cursor:default}
.au-item-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.au-item-mark{flex:none;width:1.1rem;text-align:center;color:#7c3aed;font-weight:700}
.au-group{padding:.5rem .8rem .2rem;font-size:.72rem;color:#8b87a1}
select.au-open{border-color:#7c3aed!important;box-shadow:0 0 0 3px rgba(124,58,237,.18)}

/* หน้าต่างเพิ่มหัวข้อคะแนน */
.au-field{margin:0 0 .8rem}
.au-two{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
.au-check{display:flex;align-items:center;gap:.55rem;min-height:40px;font-size:.88rem;color:#3b3752;cursor:pointer}
.au-check input{width:20px;height:20px;margin:0;flex:none;accent-color:#6d28d9}
.au-rooms{max-height:210px;overflow:auto;padding:.2rem .1rem;border:1.5px solid #e4dcfb;border-radius:.9rem;background:#faf8ff}
.au-rooms-group{padding:.4rem .7rem .1rem;font-size:.72rem;color:#7c3aed;font-weight:600}
.au-rooms .au-check{padding:0 .7rem;min-height:38px;border-radius:.6rem}
.au-rooms .au-check:hover{background:#f1ecff}
.au-linkbtn{border:0;background:none;color:#6d28d9;font:inherit;font-size:.78rem;cursor:pointer;padding:.2rem .1rem}
.au-row-head{display:flex;align-items:center;justify-content:space-between;margin:0 0 .3rem}
.au-btn:focus-visible,.au-item:focus-visible{outline:3px solid rgba(124,58,237,.35);outline-offset:2px}
.au-btn:focus:not(:focus-visible){outline:0}

/* ซ่อนปุ่มไลน์ลอยตอนมีกล่องโต้ตอบเปิดอยู่ */
body:has(.au-overlay) #contact-teacher{display:none!important}

/* ตารางส่งคะแนนสอบบนมือถือ: ย่อคอลัมน์ชื่อให้เห็นคอลัมน์คะแนนครบ */
@media (max-width:640px){
  .oe-dialog.tex-grade .tex-table .tex-name{max-width:8.2rem;overflow:hidden;text-overflow:ellipsis}
  .oe-dialog.tex-grade .tex-table th,.oe-dialog.tex-grade .tex-table td{padding-left:.45rem;padding-right:.45rem}
}

/* ===== สถิติเชิงลึก: ตัวเลขกดได้ + กราฟ + หน้าต่างรายชื่อ ===== */
.an-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin-bottom:.6rem}
.an-kpi{display:flex;flex-direction:column;align-items:flex-start;gap:.1rem;padding:.8rem .9rem;border:1px solid #e4dcfb;border-radius:1rem;background:#fff;font:inherit;text-align:left;cursor:pointer}
.an-kpi:hover,.an-kpi:focus-visible{border-color:#8b6cf0;background:#faf8ff}
.an-kpi small{font-size:.8rem;color:#5b5870}
.an-kpi strong{font-size:1.9rem;line-height:1.15;color:#4c1d95}
.an-kpi.is-bad strong{color:#991b1b}.an-kpi.is-warn strong{color:#854d0e}
.an-kpi span{font-size:.72rem;color:#7c3aed}
.an-charts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:.6rem}
.an-chart{box-sizing:border-box;min-width:0;margin-bottom:.6rem;padding:.8rem 1rem;border:1px solid #e9e3ff;border-radius:.9rem;background:#fff}
.an-chart-title{margin:0 0 .7rem;font-size:.92rem;font-weight:700;color:#1f2937}
.an-donut-body{display:flex;align-items:center;gap:1rem}
.an-donut{flex:none;display:grid;place-items:center;width:8.5rem;height:8.5rem;border-radius:50%}
.an-donut-hole{display:flex;flex-direction:column;align-items:center;justify-content:center;width:5.8rem;height:5.8rem;border-radius:50%;background:#fff}
.an-donut-hole strong{font-size:1.25rem;line-height:1.2;color:#4c1d95}
.an-donut-hole small{font-size:.72rem;color:#6b7280}
.an-legend{flex:1;min-width:0;display:flex;flex-direction:column;gap:.15rem}
.an-legend-item{display:flex;align-items:center;gap:.5rem;width:100%;min-height:2rem;padding:.1rem .4rem;border:0;border-radius:.5rem;background:transparent;font:inherit;font-size:.82rem;color:#374151;text-align:left}
button.an-legend-item{cursor:pointer}button.an-legend-item:hover{background:#f5f3ff}
.an-legend-item i{flex:none;width:.75rem;height:.75rem;border-radius:3px}
.an-legend-item span{flex:1;min-width:0}
.an-legend-item b{font-weight:600;white-space:nowrap}
.an-hint{margin:.5rem 0 0;font-size:.75rem;color:#6b7280}
.an-bars{display:flex;flex-direction:column;gap:.55rem}
.an-bar-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.2rem .6rem;font-size:.82rem;color:#374151}
.an-bar-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.an-bar-track{grid-column:1/-1;display:block;height:.65rem;border-radius:999px;background:#eceaf5;overflow:hidden}
.an-bar-fill{display:block;height:100%;border-radius:999px;background:#6d4fe0}
.an-bar-fill.is-low{background:#e26d6d}
.an-num{min-width:2.4rem;padding:.1rem .5rem;border:1px solid #ddd6fe;border-radius:999px;background:#fff;font:inherit;color:#4c1d95;text-decoration:underline;cursor:pointer}
.an-num.is-worst{color:#b91c1c;font-weight:700}
.subject-card-stat.is-click{align-items:flex-start;padding:.2rem .3rem;border:0;border-radius:.5rem;background:transparent;font:inherit;text-align:left;cursor:pointer}
.subject-card-stat.is-click:hover{background:#f1edff}
#teacher-dashboard .sp-card{cursor:pointer}
#teacher-dashboard .sp-card:hover,#teacher-dashboard .sp-card:focus-visible{border-color:#8b6cf0;box-shadow:0 4px 14px rgba(67,43,168,.14)}
.teacher-viewlog-table .teacher-viewlog-room td{background:#ede9fe;color:#4c1d95;font-weight:700}

.sp-back{position:fixed;inset:0;z-index:10040;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(30,24,60,.45)}
.sp-box{display:flex;flex-direction:column;width:min(100%,640px);max-height:88vh;overflow:hidden;border-radius:1.25rem;background:#fff;box-shadow:0 24px 70px rgba(45,35,92,.3);font-family:'AppFont',sans-serif}
.sp-head{padding:1rem 1.1rem .7rem;border-bottom:1px solid #eee9ff;background:#faf8ff}
.sp-top{display:flex;align-items:center;justify-content:space-between;gap:.8rem}
.sp-top h3{margin:0;font-size:1rem;font-weight:700;color:#4c1d95}
.sp-close,.sp-tabs button{flex:none;min-height:2.2rem;padding:.2rem .9rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;white-space:nowrap}
.sp-tabs{display:flex;gap:.4rem;margin-top:.7rem;overflow-x:auto;scrollbar-width:none}
.sp-tabs button.is-on{border-color:#7c3aed;background:#7c3aed;color:#fff}
.sp-search{box-sizing:border-box;width:100%;margin-top:.6rem;padding:.5rem .8rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;font:inherit;font-size:16px}
.sp-body{flex:1;overflow-y:auto;padding:0 1.1rem 1rem;-webkit-overflow-scrolling:touch}
.sp-room{position:sticky;top:0;display:flex;justify-content:space-between;gap:.6rem;margin:0 -1.1rem .4rem;padding:.5rem 1.1rem;background:#ede9fe;color:#4c1d95;font-size:.85rem;font-weight:700}
.sp-item{padding:.45rem 0 .55rem;border-bottom:1px solid #f0edf9}
.sp-name{display:flex;justify-content:space-between;gap:.6rem;margin:0;font-size:.88rem;font-weight:600;color:#1f2937}
.sp-name b{flex:none;font-size:.78rem;color:#b91c1c}
.sp-chips{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.3rem}
.sp-chips span{padding:.1rem .6rem;border-radius:999px;background:#f5f3ff;color:#4b5563;font-size:.75rem}
.sp-empty,.sp-error{margin:1rem 0;font-size:.85rem;color:#6b7280;text-align:center}
.sp-error{color:#991b1b}

@media (max-width:640px){
  .an-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .an-donut{width:6.6rem;height:6.6rem}
  .an-donut-hole{width:4.6rem;height:4.6rem}
  .an-donut-hole strong{font-size:1rem}
  .an-donut-body{gap:.6rem}
  .sp-back{align-items:flex-end;padding:0}
  .sp-box{width:100%;max-height:90vh;border-radius:1.25rem 1.25rem 0 0}
}
/* มือถือ/แท็บเล็ต: ใช้ขนาดตัวอักษรชุดเดิมของหน้าครู ยกเว้นตัวเลขหลัก */
@media (max-width:1023px){
  #teacher-dashboard #teacher-analytics-card .an-kpi strong{font-size:20px!important}
  #teacher-dashboard #teacher-analytics-card .an-donut-hole strong{font-size:14.4px!important}
  #teacher-dashboard #teacher-analytics-card .an-chart-title{font-size:14.4px!important}
  #teacher-dashboard #teacher-analytics-card .an-legend-item b{font-size:10.56px!important}
  #teacher-dashboard #teacher-review-card .tt-item .tt-badge{align-self:flex-start}
  #teacher-dashboard #teacher-review-card .tt-item :is(.tt-item-main,.tt-item-main b,.tt-item-main span){white-space:normal!important}
  #teacher-dashboard #teacher-analytics-card .subject-card-rate{font-size:20px!important}
}

/* เปรียบเทียบห้อง / นักเรียนเสี่ยง / คะแนน */
.an-scores{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:.7rem}
.an-score{min-width:0;padding:.8rem .9rem;border:1px solid #e9e3ff;border-radius:.9rem;background:#faf9ff}
.an-stack{display:flex;height:.8rem;margin-top:.5rem;border-radius:999px;background:#eceaf5;overflow:hidden}
.an-stack>span{display:block;height:100%}
.an-risks{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:.5rem}
.an-risk{display:flex;flex-direction:column;gap:.2rem;min-width:0;padding:.6rem .75rem;border:1px solid #fecaca;border-radius:.8rem;background:#fff7f7;font:inherit;text-align:left;cursor:pointer}
.an-risk:hover{border-color:#e05252}
.an-risk-top{display:flex;justify-content:space-between;gap:.5rem}
.an-risk-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.88rem;font-weight:600;color:#1f2937}
.an-risk-top b{flex:none;font-size:.82rem;color:#b91c1c}
.an-risk-sub{font-size:.72rem;color:#6b7280}
.an-risk-track,.an-risk-track>span{display:block;height:.4rem;border-radius:999px}
.an-risk-track{background:#fde2e2}
.an-risk-track>span{background:#e05252}
.an-good{margin:0;padding:.6rem .9rem;border-radius:.8rem;background:#f0fdf4;color:#166534;font-size:.85rem}
.an-bars.is-two{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr));gap:.7rem 1.5rem}
.an-score-title{margin:0 0 .4rem;font-size:.92rem;font-weight:700;color:#4c1d95;overflow-wrap:anywhere}
.an-pass-field{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.6rem;font-size:.8rem;color:#4b5563}
.an-pass-field input{box-sizing:border-box;width:6.5rem;min-height:2.2rem;padding:.2rem .4rem;border:1.5px solid #c4b5fd;border-radius:.6rem;background:#fff;font:inherit;font-size:16px;text-align:center}
.an-donut.is-small{width:6.2rem;height:6.2rem}
.an-donut.is-small .an-donut-hole{width:4.4rem;height:4.4rem}
.an-donut.is-small small{font-size:.65rem}
.an-score-info p{margin:0;font-size:.82rem;color:#374151}
.an-score-info .is-pass{color:#166534;font-weight:700}
.an-score-info .is-fail{color:#991b1b;font-weight:700}
.an-score-row{margin-top:.6rem;padding-top:.5rem;border-top:1px dashed #e5e0f7}
.an-score-line{display:flex;justify-content:space-between;gap:.5rem;margin-bottom:.25rem;font-size:.78rem;color:#374151}
.an-score-row .an-bar-track{height:.5rem}
.an-score-row .an-stack{height:.5rem;margin-top:.3rem}
.an-score-count{display:block;margin-top:.15rem;font-size:.72rem;color:#6b7280}
@media (max-width:1023px){
  #teacher-dashboard #teacher-analytics-card .an-risk :is(span,b){white-space:nowrap}
  #teacher-dashboard #teacher-analytics-card .an-pass-field input{font-size:16px!important}
}

/* กราฟเส้นเปรียบเทียบห้อง */
.an-line-subject{margin:.6rem 0 .2rem;font-size:.85rem;font-weight:700;color:#4c1d95}
.an-line-info{margin:0 0 .4rem;min-height:1.2rem;font-size:.75rem;color:#4b5563}
.an-line-scroll{width:100%;overflow-x:auto;overflow-y:hidden}
.an-line-scroll svg{display:block;cursor:pointer}
.an-axis{font-size:11px;fill:#6b7280}
.an-line-sum{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.5rem}
.an-line-sum>span{display:inline-flex;align-items:center;gap:.35rem;padding:.2rem .7rem;border:1px solid #e4dcfb;border-radius:999px;background:#faf9ff;font-size:.8rem;color:#374151;white-space:pre}
.an-line-sum i{width:.65rem;height:.65rem;border-radius:50%}
.an-line-sum b{color:#4c1d95}
.an-line-works{display:flex;flex-wrap:wrap;gap:.1rem .9rem;margin-top:.45rem;font-size:.72rem;color:#6b7280}

/* วงกลม % รายห้อง */
.an-rings{display:flex;flex-wrap:wrap;gap:.8rem 1.6rem;margin-bottom:.6rem}
.an-ring-item{display:flex;flex-direction:column;align-items:center;gap:.35rem}
.an-ring-item p{margin:0;font-size:.82rem;color:#374151}
@media (max-width:640px){
  .an-rings{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem .4rem}
  .an-rings .an-donut{width:5.6rem;height:5.6rem}
  .an-rings .an-donut-hole{width:4.1rem;height:4.1rem}
}

/* ===== หน้าต่างส่งคะแนนสอบเข้าตาราง: ขนาดใหญ่ ตารางอ่านง่าย ===== */
.oe-dialog.tex-grade.tex-push{box-sizing:border-box;width:100%;max-width:1100px;height:94vh;height:94dvh;display:flex;flex-direction:column;overflow:hidden;padding:1.1rem 1.25rem}
.tex-push>*{flex:none}
.tex-push>.tex-push-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:.75rem;overflow:auto}
.tex-push .tex-push-side{text-align:left}
.tex-push .tex-push-side .tex-push-controls{margin:0}
.tex-push .tex-table-wrap{overflow:auto;border:1px solid #e4dcfb;border-radius:.9rem}
.oe-dialog.tex-grade.tex-push .tex-table{display:table;width:100%;max-width:none;white-space:normal;font-size:1rem}
.oe-dialog.tex-grade.tex-push .tex-table :is(th,td){width:auto;max-width:none;overflow:visible;font-size:1rem!important;padding:.7rem .9rem;white-space:normal!important}
.oe-dialog.tex-grade.tex-push .tex-table th{position:sticky;top:0;z-index:1;white-space:nowrap!important}
.oe-dialog.tex-grade.tex-push .tex-table :is(th,td):nth-child(2){text-align:center}
.oe-dialog.tex-grade.tex-push .tex-table tbody tr:nth-child(even){background:#faf9ff}
.oe-dialog.tex-grade.tex-push .tex-table .tex-last{font-size:.9rem!important}
.tex-push>.oe-dialog-actions{margin-top:.6rem}
.tex-push>.oe-dialog-actions button{min-height:2.9rem;min-width:9rem}
.tex-push>p:empty{display:none}
@media (min-width:860px){
  .tex-push>.tex-push-body{flex-direction:row;overflow:hidden}
  .tex-push .tex-push-side{flex:0 0 340px;min-height:0;overflow:auto;padding-right:.25rem}
  .tex-push .tex-table-wrap{flex:1 1 auto;min-width:0;min-height:0}
}
@media (max-width:859px){
  .tex-push .tex-table-wrap{flex:none;max-height:62vh;max-height:62dvh;min-height:16rem}
  .tex-push .tex-push-side{flex:none}
}
@media (max-width:640px){
  .oe-overlay:has(>.tex-push){padding:.4rem}
  .oe-dialog.tex-grade.tex-push{height:97vh;height:97dvh;padding:.8rem .7rem}
  .oe-dialog.tex-grade.tex-push .tex-table :is(th,td){font-size:.82rem!important;padding:.55rem .4rem}
  .oe-dialog.tex-grade.tex-push .tex-table th{white-space:normal!important}
  .oe-dialog.tex-grade.tex-push .tex-table .tex-last{font-size:.75rem!important}
  .tex-push>.oe-dialog-actions button{min-width:0;flex:1}
}

/* ===== ประกาศและป๊อปอัป: การ์ดส่งข้อความเดียว ===== */
#teacher-messages-view .msg-compose{border:1px solid #e4dcfb;border-radius:16px;padding:16px;background:#fff;margin-bottom:16px}
#teacher-messages-view .msg-step{font-size:.9rem;font-weight:700;color:#4c1d95;margin:14px 0 6px}
#teacher-messages-view .msg-compose>.msg-step:first-child{margin-top:0}
#teacher-messages-view .msg-seg{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
#teacher-dashboard #teacher-messages-view .msg-seg button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1rem;min-height:3.4rem;padding:.45rem .5rem;border:1.5px solid #d8d0f7;border-radius:12px;background:#fff;color:#4c1d95;font:inherit;font-weight:600;line-height:1.35;text-align:center;cursor:pointer}
#teacher-dashboard #teacher-messages-view .msg-seg button small{font-weight:400;font-size:.75rem;opacity:.85}
#teacher-dashboard #teacher-messages-view .msg-seg button[aria-pressed="true"]{border-color:#7c3aed;background:#7c3aed;color:#fff}
#teacher-messages-view .msg-compose textarea{min-height:6rem}
#teacher-messages-view .msg-hint{font-size:.8rem;color:#6b7280;margin:6px 0 0;line-height:1.5}
#teacher-dashboard #teacher-messages-view .msg-send{display:block;width:100%;min-height:3rem;margin-top:14px;padding:.5rem 1rem;border:0;border-radius:12px;background:#6d28d9;color:#fff;font:inherit;font-weight:700;cursor:pointer}
#teacher-dashboard #teacher-messages-view #teacher-popup-title-save{margin-top:4px;padding:.2rem 0;border:0;background:none;color:#6d28d9;font:inherit;font-size:.8rem;text-decoration:underline;cursor:pointer}
#teacher-messages-view #pick-kind,#teacher-messages-view .ui-pick:has(>#pick-kind){display:none}
#teacher-messages-view .msg-compose .pick-cols{margin:0;gap:.5rem}
#teacher-dashboard #teacher-messages-view .pick-cols label{display:inline-flex;align-items:center;gap:.45rem;min-height:2.6rem;margin:0;padding:.3rem .85rem;border:1.5px solid #d8d0f7;border-radius:999px;font-size:.88rem;cursor:pointer}
#teacher-dashboard #teacher-messages-view .pick-cols label:has(input:checked){border-color:#7c3aed;background:#ede9fe;color:#4c1d95;font-weight:600}
#teacher-dashboard #teacher-messages-view .pick-cols input{width:1.05rem;height:1.05rem;margin:0;padding:0;flex:none;accent-color:#6d28d9}
#teacher-messages-view .msg-compose #pick-result:empty{display:none}
#teacher-messages-view .msg-each{border:1px solid #e4dcfb;border-radius:16px;padding:0 16px;background:#fff}
#teacher-messages-view .msg-each>summary{min-height:3.2rem;display:flex;align-items:center;justify-content:space-between;gap:.5rem;font-weight:700;color:#4c1d95;cursor:pointer;list-style:none}
#teacher-messages-view .msg-each>summary::-webkit-details-marker{display:none}
#teacher-messages-view .msg-each>summary::after{content:"▾"}
#teacher-messages-view .msg-each[open]>summary::after{content:"▴"}
#teacher-messages-view .msg-each[open]{padding-bottom:16px}
#teacher-messages-view .msg-each>div:last-child{overflow-x:auto}
#teacher-messages-view [data-msg-show]{display:none}
#teacher-messages-view .msg-compose[data-kind="announcement"][data-mode="text"] [data-msg-show="announcement text"],
#teacher-messages-view .msg-compose[data-kind="popup"][data-mode="text"] [data-msg-show="popup text"],
#teacher-messages-view .msg-compose[data-mode="score"] [data-msg-show="score"]{display:block}

/* ===== หน้าประกาศและป๊อปอัป: มุมโค้งมนให้เข้ากับหน้าอื่น ===== */
#teacher-dashboard #teacher-messages-view #teacher-messages-back{min-height:2.5rem;padding:.4rem 1.1rem;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:inherit;font-size:.875rem;cursor:pointer}
#teacher-dashboard #teacher-messages-view .msg-compose,#teacher-dashboard #teacher-messages-view .msg-each{border-radius:22px;box-shadow:0 8px 24px rgba(91,33,182,.07)}
#teacher-dashboard #teacher-messages-view .msg-seg button{border-radius:18px}
#teacher-dashboard #teacher-messages-view .msg-compose input[type=text],#teacher-dashboard #teacher-messages-view textarea{border-radius:16px;padding:.65rem .95rem}
#teacher-dashboard #teacher-messages-view .msg-send{border-radius:999px}
#teacher-dashboard #teacher-messages-view .msg-each [data-clear-msg]{border-radius:999px}
#teacher-dashboard #teacher-messages-view .msg-each>div:last-child{border:1px solid #e4dcfb;border-radius:16px}
#teacher-dashboard #teacher-messages-view .teacher-message-table{border-style:hidden}
#teacher-dashboard #teacher-messages-view .teacher-message-table :is(th,td){border-color:#ede9fe}

/* ===== ปุ่มอัปเดตข้อมูล (ลอยมุมจอ) ===== */
#teacher-refresh{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;display:flex;align-items:center;gap:.5rem;min-height:3rem;padding:.55rem 1.15rem;border:0;border-radius:999px;background:#6d28d9;color:#fff;font:inherit;font-size:.9rem;font-weight:600;box-shadow:0 8px 22px rgba(76,29,149,.35);cursor:pointer}
#teacher-refresh[hidden]{display:none}
#teacher-refresh:disabled{opacity:.85;cursor:wait}
#teacher-refresh svg{width:1.2rem;height:1.2rem;flex:none}
#teacher-refresh.is-busy svg{animation:trf-spin .9s linear infinite}
#teacher-refresh.is-ok{background:#15803d}
#teacher-refresh.is-bad{background:#b91c1c}
@keyframes trf-spin{to{transform:rotate(360deg)}}
#teacher-dashboard{padding-bottom:5rem}
body:has(.tap-layer,.oe-overlay,.au-overlay,.sp-back,.ui-back) #teacher-refresh{display:none}
