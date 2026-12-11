// =====================================================
// SUPABASE CONFIGURATION & RPC CLIENT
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
