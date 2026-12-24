import { rpc, live } from "./family-net.js";
import { mountPanel } from "./family-panel.js";
const root = document.getElementById("root"), bar = document.getElementById("net");
let key = location.hash.slice(1); const LS = "usra-remote-key";
try { if (key) localStorage.setItem(LS, key); else key = localStorage.getItem(LS) || ""; } catch (e) { /* ignore */ }
const say = (m) => { bar.hidden = !m; bar.textContent = m || ""; };
const stopMsg = (t, d) => { root.className = "pn"; root.innerHTML = `<div class="wait"><b>${t}</b>${d}</div>`; };
let v = -1, fails = 0, panel = null, tm = 0, busy = false, dead = false, net = null, fast = 0, stamp = 0;
const show = (s) => { if (!panel) { root.innerHTML = ""; panel = mountPanel(root, send); } panel.set(s); };
async function send(c) {
  const m = { ...c, _: Math.random().toString(36).slice(2, 10) };
  if (net) net.send("cmd", m); // الفوري، والثاني تحته احتياط لنفس الأمر
  try { const ok = await rpc("fs_cmd", { p_key: key, p_cmd: m }); if (!ok) throw new Error("gone"); } catch (e) { if (!net || !net.up()) { say("ما وصل الأمر، اضغط مرة ثانية"); setTimeout(() => say(""), 2500); } }
  if (!net || !net.up()) { clearTimeout(tm); tm = setTimeout(tick, 200); }
}
async function tick() {
  clearTimeout(tm); if (busy || dead) return; busy = true;
  try {
    const t0 = Date.now(), r = await rpc("fs_poll", { p_key: key, p_v: v }); fails = 0;
    if (!r.ok) { dead = true; stopMsg("الرابط انتهى", "امسح الباركود من الشاشة من جديد."); return; }
    if (r.state) { v = r.v; if (t0 - fast > 2500 || !panel) show(r.state); }
    say(r.scr > 12 ? "الشاشة ما ترد. تأكد إن صفحة العرض مفتوحة على اللاب توب" : "");
  } catch (e) { if (++fails > 2) say("النت ضعيف، نحاول نرجّع الاتصال…"); }
  finally { busy = false; if (!dead) tm = setTimeout(tick, document.hidden ? 4000 : fails ? 1500 : net && net.up() ? 2200 : 650); }
}
if (!/^[0-9a-f-]{36}$/i.test(key)) stopMsg("افتحها من الباركود", "شغّل صفحة العرض على اللاب توب، وامسح الباركود اللي يطلع فيها.");
else { net = live(key, (e, p) => { if (e === "up") net.send("hi", {}); else if (e === "state" && p && p.t >= stamp) { stamp = p.t; fast = Date.now(); show(p.s); } }); tick(); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) { fast = 0; v = -1; tick(); if (net) net.send("hi", {}); } });
window.addEventListener("hashchange", () => location.reload());
try { if ("wakeLock" in navigator) { const w = () => navigator.wakeLock.request("screen").catch(() => {}); document.addEventListener("click", w, { once: true }); } } catch (e) { /* ignore */ }
