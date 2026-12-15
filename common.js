// =====================================================
// common.js — ส่วนกลางที่ใช้ร่วมกันทั้งหน้านักเรียน (index.html) และหน้าครู (teacher.html)
// ตัวกลางเชื่อมข้อมูล: ทั้งสองหน้าคุยกับฐานข้อมูล Supabase ชุดเดียวกันผ่าน supabaseRpc ตัวนี้
// =====================================================
const SUPABASE_URL = 'https://arcrucyzhjbsckjjabap.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gVuB5HUiKDoMMkwEWMjkFw_d5POs_e6';

async function supabaseRpc(fnName, params = {}) {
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

window.__SUPABASE_RPC = supabaseRpc;



// ตัวกลางเชื่อมข้อมูล (ใช้ได้ทั้งสองหน้า)
window.SchoolAPI = {
  rpc: supabaseRpc,
  teacherToken: function () { try { return sessionStorage.getItem('teacherToken') || ''; } catch (e) { return ''; } },
  teacherRpc: function (name, params) { return supabaseRpc(name, Object.assign({ p_token: window.SchoolAPI.teacherToken() }, params || {})); }
};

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
