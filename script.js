html, body { touch-action: pan-y; }
    body { font-family: 'Mitr', sans-serif; font-size: 14px; line-height: 1.5; }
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
    .studentPopup-ack { width: 100%; margin-top: 1rem; border: 0; border-radius: .8rem; background: #7c3aed; color: #fff; padding: .75rem 1rem; font: 500 1rem 'Mitr', sans-serif; cursor: pointer; transition: background .2s, transform .2s; }
    .studentPopup-ack:hover, .studentPopup-ack:focus-visible { background: #6d28d9; transform: translateY(-1px); outline: 3px solid #c4b5fd; outline-offset: 2px; }
    @keyframes studentPopupIn { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .website-stats { width: 100%; padding: 10px 4px; box-sizing: border-box; font-family: 'Mitr', sans-serif; color: #263445; }
    .stats-header { margin-bottom: 10px; }.stats-title { font-size: 16px; font-weight: 600; margin-bottom: 2px; }.stats-subtitle { font-size: 10px; color: #7b8794; }.stats-toggle { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 8px; margin: 4px 0; border: 1px solid #dfd1b5; border-radius: 8px; background: rgba(255,251,235,.72); color: #59677a; font: 600 13px 'Mitr', sans-serif; text-align: left; cursor: pointer; transition: background .2s, color .2s; } #stats-title-toggle { border: 0; background: transparent; padding-left: 0; padding-right: 0; cursor: default; } #stats-room-toggle { margin-top: 22px; } #stats-overview .stats-card { border: 0; box-shadow: none; background: transparent; }.stats-toggle:hover, .stats-toggle:focus-visible { background: rgba(255,251,235,.9); color: #6d28d9; outline: 2px solid #a78bfa; outline-offset: 2px; }.stats-more { padding: 3px 7px; border: 1px solid #8b5cf6; border-radius: 5px; color: #6d28d9; font-size: 10px; white-space: nowrap; }.stats-details { scroll-margin-top: 12px; }.stats-options { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 10px; }.stats-options button { border: 0; background: transparent; color: #59677a; padding: 3px 4px; cursor: pointer; font: 500 11px 'Mitr', sans-serif; text-decoration: underline; }.stats-options button:hover, .stats-options button:focus-visible { color: #6d28d9; outline: 2px solid #c4b5fd; outline-offset: 2px; }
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
  font: 500 14px 'Mitr', sans-serif;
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
  font-family: 'Mitr', sans-serif;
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
  font: 14px 'Mitr', sans-serif;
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
  font: 500 15px 'Mitr', sans-serif;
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
  font-family: 'Mitr', sans-serif;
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
   ใช้ฟอนต์ Mitr เหมือนกันทั้งระบบ
   ========================================== */
html, body, body *,
body input::placeholder {
  font-family: 'Mitr', sans-serif !important;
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

.tex-field.tex-check { flex-direction: row; align-items: center; gap: .5rem; }
.tex-field.tex-check input { width: auto; }

.tex-sum-table { width:100%; border-collapse:collapse; font-size:.85rem; margin:.6rem 0; }
.tex-sum-table th { background:#f1edff; padding:.45rem .6rem; text-align:left; white-space:nowrap; }
.tex-sum-table td { padding:.4rem .6rem; border-top:1px solid #eee9fb; }
.tex-sum-table td.num { text-align:right; font-variant-numeric:tabular-nums; }
.tex-sum-table tr.is-total td { font-weight:700; background:#faf8ff; }
