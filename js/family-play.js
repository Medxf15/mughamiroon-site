// جوال الأسرة (اختياري): يختار فريقه ويجاوب. بدون أسماء ولا بيانات.
import { rpc } from "./family-net.js";
const A = document.getElementById("a"), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ink = (c) => (["#F28A2E", "#F2D43A", "#1FAF6B"].includes(c) ? "#14122b" : "#fff");
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
let me = { pid: uid(), team: -1 }, v = -1, P = null, my = {}, last = "";
try { const o = JSON.parse(localStorage.getItem("usra-play-" + code) || "null"); if (o) me = o; } catch (e) { /* ignore */ }
const save = () => { try { localStorage.setItem("usra-play-" + code, JSON.stringify(me)); } catch (e) { /* ignore */ } };
const play = (rnd, val) => rpc("fs_play", { p_code: code, p_rnd: rnd, p_pid: me.pid, p_team: me.team, p_val: val });
function draw(h) { if (h !== last) { last = h; A.innerHTML = h; } }
function view() {
  if (!P) return draw("<h1>لحظة…</h1>");
  if (P.m === "off") return draw("<h1>العيون على الشاشة</h1><p>اللعب الحين بدون جوالات</p>");
  if (me.team < 0 || !P.t[me.team]) return draw(`<h1>وش فريقكم؟</h1>${P.t.map(([n, c], i) => `<button data-t="${i}" style="background:${c};color:${ink(c)}">${esc(n)}</button>`).join("")}`);
  const [n, c] = P.t[me.team], tag = `<p style="color:${c === "#0A64E6" ? "#7FB2FF" : c}">${esc(n)}</p>`;
  if (P.m === "opt") return draw(`${tag}<h1>وش جوابك؟</h1>${P.o.map((o, i) => `<button data-v="${i + 1}" class="${my[P.n] === i + 1 ? "on" : ""}">${esc(o)}</button>`).join("")}`);
  if (P.m === "num") return draw(`${tag}<h1>كم تتوقع؟</h1><input id="x" type="number" inputmode="numeric" value="${my[P.n] ?? ""}"><button data-num="1">${my[P.n] != null ? "وصل، تقدر تغيّره" : "أرسل"}</button>`);
  return draw(`${tag}<h1>العيون على الشاشة</h1><p>إذا جا دورك بيطلع لك السؤال هنا</p><button data-ch="1" style="background:none;font-size:16px;color:#B7C0EC">غيّر الفريق</button>`);
}
A.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  try {
    if (d.ch) { me.team = -1; view(); } else if (d.t) { me.team = +d.t; if (await play(0, 1)) save(); else me.team = -1; view(); }
    else if (d.v) { my[P.n] = +d.v; view(); await play(P.n, +d.v); } else if (d.num) { const x = document.getElementById("x").value; if (x !== "" && isFinite(+x)) { my[P.n] = +x; document.activeElement.blur(); view(); await play(P.n, +x); } }
  } catch (err) { /* يعيد المحاولة بالضغط */ }
});
async function tick() {
  let w = 1500; try { const r = await rpc("fs_view", { p_code: code, p_v: v }); if (!r.ok) { draw("<h1>امسح الباركود من الشاشة</h1><p>الرابط هذا انتهى</p>"); return; } if (r.pub) { v = r.v; P = r.pub; } if (!(document.activeElement && document.activeElement.id === "x" && P.m === "num")) view(); if (P && P.m === "off") w = 5000; } catch (e) { w = 3000; }
  setTimeout(tick, document.hidden ? 6000 : w + Math.random() * 300);
}
if (code.length === 6) tick(); else draw("<h1>امسح الباركود من الشاشة</h1>");
