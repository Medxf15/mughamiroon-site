// اتصال الشاشة بالجوال: قناة فورية، ومعها قاعدة البيانات احتياط (رمز سري عشوائي لكل ليلة)
const HOST = "wceepxckasjmzobbjwpf.supabase.co", KEY = "sb_publishable_F1cA5FIVo5NieSQZ6S4-cg_xn-KtdiW";
export async function rpc(fn, args) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch(`https://${HOST}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}), signal: ac.signal });
    if (!r.ok) throw new Error("net " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
// قناة فورية بين الشاشة وجوال المشرف. لو ما اشتغلت، كل شي يكمّل بالطريقة العادية.
export function live(key, on) {
  let ws = null, ref = 0, hb = 0, up = false, dead = false, tries = 0; const topic = "realtime:usra-" + key;
  const raw = (event, payload, tp) => { try { ws.send(JSON.stringify({ topic: tp || topic, event, payload, ref: String(++ref), join_ref: "1" })); return true; } catch (e) { return false; } };
  const open = () => {
    if (dead) return;
    try { ws = new WebSocket(`wss://${HOST}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`); } catch (e) { return; }
    ws.onopen = () => { raw("phx_join", { config: { broadcast: { ack: false, self: false }, presence: { key: "" }, private: false } }); clearInterval(hb); hb = setInterval(() => raw("heartbeat", {}, "phoenix"), 25000); };
    ws.onmessage = (m) => { let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (d.topic !== topic) return; if (d.event === "phx_reply" && d.payload && d.payload.status === "ok" && !up) { up = true; tries = 0; on("up"); } else if (d.event === "broadcast" && d.payload) on(d.payload.event, d.payload.payload); };
    ws.onclose = () => { up = false; clearInterval(hb); if (!dead) setTimeout(open, Math.min(15000, 1000 * 2 ** tries++)); };
  };
  open();
  return { send: (e, p) => up && ws.readyState === 1 && raw("broadcast", { type: "broadcast", event: e, payload: p }), up: () => up, close: () => { dead = true; try { ws.close(); } catch (e) { /* ignore */ } } };
}
