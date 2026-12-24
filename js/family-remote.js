import { rpc } from "./family-net.js";
import { mountPanel } from "./family-panel.js";
const root = document.getElementById("root"), net = document.getElementById("net"), wait = document.getElementById("wait");
let key = location.hash.slice(1); const LS = "usra-remote-key";
try { if (key) localStorage.setItem(LS, key); else key = localStorage.getItem(LS) || ""; } catch (e) { /* ignore */ }
const say = (m) => { net.hidden = !m; net.textContent = m || ""; };
const stopMsg = (t, d) => { root.className = "pn"; root.innerHTML = `<div class="wait"><b>${t}</b>${d}</div>`; };
let v = -1, fails = 0, panel = null, tm = 0, busy = false, dead = false;
async function send(c) { try { const ok = await rpc("fs_cmd", { p_key: key, p_cmd: c }); if (!ok) throw new Error("gone"); } catch (e) { say("ما وصل الأمر، اضغط مرة ثانية"); setTimeout(() => say(""), 2500); } clearTimeout(tm); tm = setTimeout(tick, 200); }
async function tick() {
  clearTimeout(tm); if (busy || dead) return; busy = true;
  try {
    const r = await rpc("fs_poll", { p_key: key, p_v: v }); fails = 0;
    if (!r.ok) { dead = true; stopMsg("الرابط انتهى", "امسح الباركود من الشاشة من جديد."); return; }
    if (r.state) { v = r.v; if (!panel) { root.innerHTML = ""; panel = mountPanel(root, send); } panel.set(r.state); }
    say(r.scr > 12 ? "الشاشة ما ترد. تأكد إن صفحة العرض مفتوحة على اللاب توب" : "");
  } catch (e) { if (++fails > 2) say("النت ضعيف، نحاول نرجّع الاتصال…"); }
  finally { busy = false; if (!dead) tm = setTimeout(tick, document.hidden ? 4000 : fails ? 1500 : 650); }
}
if (!/^[0-9a-f-]{36}$/i.test(key)) stopMsg("افتحها من الباركود", "شغّل صفحة العرض على اللاب توب، وامسح الباركود اللي يطلع فيها.");
else tick();
document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
window.addEventListener("hashchange", () => location.reload());
try { if ("wakeLock" in navigator) { const w = () => navigator.wakeLock.request("screen").catch(() => {}); document.addEventListener("click", w, { once: true }); } } catch (e) { /* ignore */ }
