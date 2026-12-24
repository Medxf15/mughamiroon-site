// اتصال الشاشة بالجوال عن طريق قاعدة البيانات (رمز سري عشوائي لكل ليلة)
const URL_ = "https://wceepxckasjmzobbjwpf.supabase.co";
const KEY = "sb_publishable_F1cA5FIVo5NieSQZ6S4-cg_xn-KtdiW";
export async function rpc(fn, args) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}), signal: ac.signal });
    if (!r.ok) throw new Error("net " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
