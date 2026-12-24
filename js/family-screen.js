// شاشة العرض (اللاب توب). تشتغل لحالها بالماوس، ويتحكم فيها جوال المشرف بعد مسح الباركود.
import { TYPES, DATA, COLORS, LV } from "./family-data.js";
import { ic, ob } from "./family-icons.js";
import { fresh, reduce } from "./family-core.js";
import { mountPanel } from "./family-panel.js";
import { rpc } from "./family-net.js";
import qrcode from "./qrcode-lib.js";

const $ = (i) => document.getElementById(i), LS = "usra-show-v1";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dark = (c) => (["#F28A2E", "#F2D43A", "#1FAF6B"].includes(c) ? "#14122b" : "#fff");
let S = null, room = { key: "", seq: 0 };
try { const o = JSON.parse(localStorage.getItem(LS) || "null"); if (o && Date.now() - o.at < 14 * 3600e3) { S = o.S; room = o.room; S.timer.run = false; if (S.draw) S.draw.spin = false; if (S.item && S.item.stage === "show") S.item.stage = "ready"; } } catch (e) { /* ignore */ }
const resumed = !!S; if (!S) S = fresh();
const save = () => { try { localStorage.setItem(LS, JSON.stringify({ S, room, at: Date.now() })); } catch (e) { /* ignore */ } };

// ── الصوت: نغمات صفارة قصيرة فقط ──
let ax = null;
function tone(f, d, at = 0, v = 0.16) { if (!S.cfg.sound || !ax) return; const o = ax.createOscillator(), g = ax.createGain(), t = ax.currentTime + at; o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ax.destination); o.start(t); o.stop(t + d); }
const beep = (k) => { if (k === "flip") tone(320, 0.07); else if (k === "tick") tone(760, 0.06); else if (k === "good") { tone(660, 0.1); tone(990, 0.16, 0.1); } else if (k === "end") { tone(1250, 0.35, 0, 0.22); tone(1250, 0.6, 0.45, 0.22); } };

// ── الرسم ──
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s); };
const left = () => (S.timer.run ? Math.max(0, (S.timer.end - Date.now()) / 1000) : S.timer.left);
let seqTm = [], seqKey = "";

function eye(I, d) {
  const g = I.gen, st = I.stage;
  if (st === "ready") return `<h2>${d.t}</h2><div class="q s">${d.q}</div><div class="how">جاهزين؟</div>`;
  if (d.g === "gone") {
    const n = g.ids.length, cols = { 6: 3, 9: 5, 12: 6 }[n], s = { 6: 14, 9: 13, 12: 12.5 }[n];
    const cell = (i, c) => `<div class="${c || ""}">${ob(g.ids[i], g.cols[i])}</div>`;
    const wrap = (h) => `<div class="gr" style="--s:calc(${s}*var(--u));grid-template-columns:repeat(${cols},var(--s))">${h}</div>`;
    if (st === "show") return wrap(g.ids.map((_, i) => cell(i)).join(""));
    if (st === "hide") return `<div class="q s">وش اللي اختفى؟</div>${wrap(g.order.map((i) => cell(i)).join(""))}`;
    return `<div class="gr" style="--s:calc(17*var(--u));grid-template-columns:var(--s)">${cell(g.miss, "hit")}</div><div class="an">${esc(g.ans)}</div>`;
  }
  if (d.g === "count") {
    const field = `<div class="bl">${g.cells.map(([c, k, x, y]) => `<i style="left:${(c % 10) * 10 + 1.4 + x / 28}%;top:${Math.floor(c / 10) * 25 + 3 + y / 14}%">${ob([0, 2, 0][k], ["#F28A2E", "#F2D43A", "#E6297A"][k])}</i>`).join("")}</div>`;
    if (st === "show") return field;
    if (st === "hide") return `<h2>كم كورة شفتوا؟</h2>`;
    return `${field}<div class="an m">${g.n}</div>`;
  }
  if (d.g === "seq") {
    if (st === "show") return `<div class="sq" id="sq" style="background:var(--ln)"></div>`;
    if (st === "hide") return `<h2>قولوها بالترتيب</h2><div class="q s">${g.s.length} ألوان</div>`;
    return `<div class="sl">${g.s.map((i) => `<div style="background:${COLORS[i][1]};color:${dark(COLORS[i][1])}">${COLORS[i][0]}</div>`).join("")}</div>`;
  }
  const cols = { 15: 5, 28: 7, 40: 10 }[g.n], s = { 15: 10, 28: 7.4, 40: 7.4 }[g.n];
  return `<div class="gr" style="gap:calc(.9*var(--u));--s:calc(${s}*var(--u));grid-template-columns:repeat(${cols},var(--s))">${Array.from({ length: g.n }, (_, i) => `<div class="${st === "reveal" ? (i === g.at ? "hit" : "dm") : ""}">${i === g.at && g.flip ? `<span class="fp">${ob(g.a, g.col)}</span>` : ob(i === g.at ? g.b : g.a, g.col)}<span class="nn">${i + 1}</span></div>`).join("")}</div>`;
}

function itemHtml() {
  const I = S.item, d = DATA[I.type][I.id], T = TYPES[I.type], rv = I.stage === "reveal"; let b = "";
  if (I.type === "know") b = `<div class="q l">${d.q}</div><div class="how">${d.how}</div>`;
  else if (I.type === "ask") b = d.o ? `<div class="q">${d.q}</div><div class="op">${d.o.map((o, i) => `<div class="${rv ? (i + 1 === d.r ? "y" : "z") : ""}"><b>${i + 1}</b>${o}</div>`).join("")}</div>${rv && d.w ? `<div class="wy">${d.w}</div>` : ""}` : `<div class="q">${d.q}</div>${rv ? `<div class="an${d.ans.length > 14 ? " m" : ""}">${d.ans}</div>` : ""}`;
  else if (I.type === "move") b = `<h2>${d.t}</h2><div class="q s">${d.q}</div><div class="fx"><span>الفوز: <b>${d.win}</b></span><span>الأدوات: <b>${d.tool}</b></span></div>`;
  else if (I.type === "gift") b = `<h2>${d.t}</h2><div class="q s">${d.q}</div>`;
  else b = eye(I, d);
  const p = I.type === "gift" ? "" : `${I.dbl ? "دبل · " : ""}${!I.pts ? "" : I.pts === 1 ? "نقطة وحدة" : I.pts === 2 ? "نقطتين" : I.pts + (I.pts > 10 ? " نقطة" : " نقاط")}`;
  return `<div class="it" style="--c:${T.c};--k:${T.ink}"><div class="ih">${ic(T.ic)}<span>${T.n}${d.lv ? " · " + LV[d.lv] : ""}</span><em>${p}</em></div><div class="ib">${b}</div></div>`;
}
const V = {
  home: () => `<div class="home"><p>نادي مهارة · حي الهجرة</p><h1>أسرة الهجرة</h1><p>سفرة وحدة، وليلة تجمعنا كلنا</p><div class="w">${Object.values(TYPES).map((t) => `<i style="background:${t.c};color:${t.ink}">${ic(t.ic)}</i>`).join("")}</div></div>`,
  dark: () => `<div class="home"><h1>أسرة الهجرة</h1></div>`,
  board: () => `<div class="bd n${S.cfg.tiles}" style="grid-template-columns:repeat(${S.cfg.tiles === 12 ? 4 : 6},1fr);grid-auto-rows:1fr">${S.board.map((x) => (x.open ? `<div class="bt o" style="--c:${TYPES[x.t].c}">${ic(TYPES[x.t].ic)}</div>` : `<button type="button" class="bt" data-n="${x.n}"><span>${x.n}</span></button>`)).join("")}</div>`,
  item: () => (S.item ? itemHtml() : V.home()),
  draw: () => { const D = S.draw; if (!D) return V.home(); const t = { team: "مين عليه الدور؟", num: "الرقم الفايز", game: "وش بتلعبون؟", dish: "طبق الليلة" }[D.k]; return `<div class="ce"><div class="l">${t}</div><div id="dv" class="v ${D.k === "num" ? "n" : D.val.length > 16 ? "x" : ""} ${D.spin ? "" : "ok"}" ${D.col && !D.spin ? `style="color:${D.col === "#0A64E6" && !S.cfg.light ? "#7FB2FF" : D.col}"` : ""}>${D.spin ? "…" : esc(D.val)}</div><div class="l">${D.spin ? "&nbsp;" : esc(D.sub)}</div></div>`; },
  timer: () => `<div class="ce"><div class="l">${esc(S.timer.label)}</div><div class="tb" id="tb">${mmss(left())}</div></div>`,
  hall: () => { const h = S.hall, ok = h.sum >= h.goal; return `<div class="ce"><div class="l">${ok ? "وصلنا الهدف! الصالة كلها فازت" : "كل نقطة تجمعونها هنا، والهدف واحد للكل"}</div><div class="v n">${h.sum}</div><div class="l">من ${h.goal}</div><div class="br"><i style="width:${Math.min(100, (h.sum / h.goal) * 100)}%"></i></div></div>`; },
  result: () => { const m = Math.max(1, ...S.teams.map((t) => t.p)), w = S.teams.filter((t) => t.p === m), any = S.teams.some((t) => t.p); return `<div class="ce"><div class="v x">${!any ? "نتيجة الليلة" : w.length > 1 ? "تعادل، والكل فايز!" : "مبروك لفريق " + esc(w[0].n)}</div><div class="rs">${S.teams.map((t) => `<div style="--c:${t.c}"><b>${t.p}</b><i style="height:${8 + (t.p / m) * 52}%"></i>${esc(t.n)}</div>`).join("")}</div><div class="l" style="margin-top:.6em">شكرًا لكل أسرة شاركتنا سفرة الليلة</div></div>`; },
};

let last = "";
function draw() {
  document.body.className = (S.cfg.light ? "lt" : "dk") + ($("side").hidden ? "" : " sd");
  const html = V[S.screen] ? V[S.screen]() : V.home();
  if (html !== last) {
    // لا نعيد حركة القلب إذا اللعبة نفسها
    const id = S.item ? S.item.type + S.item.id + S.item.tile : "", same = S.screen === "item" && draw.id === id;
    $("st").innerHTML = html; last = html; if (same) { const n = $("st").querySelector(".it"); if (n) n.style.animation = "none"; } draw.id = S.screen === "item" ? id : "";
  }
  const showF = S.cfg.scores && (S.screen === "board" || (S.screen === "item" && S.item && S.item.type !== "eye"));
  $("ft").className = S.screen === "board" ? "" : "fl";
  $("ft").innerHTML = showF ? S.teams.map((t, i) => `<div class="${S.screen === "board" && i === S.turn ? "on" : ""}" style="--c:${t.c};--k:${dark(t.c)}"><span>${esc(t.n)}</span>${S.screen === "board" && i === S.turn ? "<small>دوركم</small>" : ""}<b>${t.p}</b></div>`).join("") : "";
  const tt = S.screen === "item" && S.item && S.item.type !== "gift" && !(S.item.gen && ["ready", "show"].includes(S.item.stage)) && (S.timer.run || S.timer.done || DATA[S.item.type][S.item.id].s);
  $("hd").innerHTML = `<img src="assets/mahara-color.png" alt="نادي مهارة"><b>أسرة الهجرة</b>${tt ? `<span class="t" id="ht">${mmss(left())}</span>` : ""}`;
  tickUi();
  const sk = S.item && S.item.gen && S.item.gen.s && S.item.stage === "show" ? S.item.id + ":" + S.item.run : "";
  if (sk !== seqKey) { seqKey = sk; seqTm.forEach(clearTimeout); seqTm = []; if (sk) S.item.gen.s.forEach((c, i) => { seqTm.push(setTimeout(() => { const q = $("sq"); if (q) { q.style.background = COLORS[c][1]; q.style.color = dark(COLORS[c][1]); q.textContent = COLORS[c][0]; beep("tick"); } }, 300 + i * 1100), setTimeout(() => { const q = $("sq"); if (q) { q.style.background = "var(--ln)"; q.textContent = ""; } }, 300 + i * 1100 + 850)); }); }
}
let lastSec = -1;
function tickUi() {
  const l = left(), low = l <= 5 && (S.timer.run || S.timer.done), h = $("ht"), b = $("tb");
  if (h) { h.textContent = mmss(l); h.className = "t" + (low ? " low" : S.timer.run ? " run" : ""); }
  if (b) { b.textContent = mmss(l); b.className = "tb" + (low ? " low" : ""); }
  if (S.timer.run) {
    const s = Math.ceil(l); if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) beep("tick"); }
    if (l <= 0) { const T = S.timer; beep("end"); if (T.rep && S.screen !== "item") { T.left = T.total; T.end = Date.now() + T.total * 1000; } else { T.run = false; T.left = 0; T.done = true; } changed(); }
  }
}
setInterval(tickUi, 150);
let spinT = 0; setInterval(() => { const D = S.draw, e = $("dv"); if (!D || !D.spin || S.screen !== "draw" || !e) return; spinT++; const pool = D.k === "num" ? null : D.k === "team" ? S.teams.map((t) => t.n) : D.k === "game" ? DATA.move.map((m) => m.t) : ["كبسة", "سمبوسة", "كيك", "حمص", "قهوة", "لقيمات", "فطاير", "عصير"]; e.textContent = pool ? pool[spinT % pool.length] : 1 + Math.floor(Math.random() * D.max); if (spinT % 2) beep("tick"); }, 110);

// ── الأوامر ──
let dirty = true, panel = null;
function changed() { dirty = true; save(); draw(); if (panel && !$("side").hidden) panel.set(pub()); }
const fx = { beep, change: changed, after: (ms, f) => setTimeout(f, ms), dishes: async () => (await rpc("potluck_public")).map((x) => x.dish) };
const run = (c) => { try { reduce(S, c, fx); } catch (e) { console.error(e); } changed(); };
const pub = () => ({ ...S, timer: { ...S.timer, left: left() } });
$("st").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) run({ a: "pick", n: +b.dataset.n }); });

function toggleSide() { const s = $("side"); s.hidden = !s.hidden; draw(); if (!s.hidden) { if (!panel) panel = mountPanel(s, run); panel.set(pub()); } }
$("cog").innerHTML = ic("settings"); $("cog").onclick = toggleSide;
const link = () => new URL("usra-remote.html#" + room.key, location.href).href;
function showQr(on) {
  const q = $("qr"); q.hidden = !on; if (!on) return;
  let code = `<p>ما فيه اتصال بالنت الحين. تقدر تتحكم من اللاب توب.</p>`;
  if (room.key) { const c = qrcode(0, "M"); c.addData(link()); c.make(); code = c.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  q.innerHTML = `<div class="bx1">${code}<div><h2>امسح بجوالك</h2><p>ويصير جوالك هو لوحة التحكم. تختفي هذي الشاشة أول ما يتصل.</p><button type="button" class="g" id="qx">كمّل من اللاب توب</button></div></div>`;
  $("qx").onclick = () => showQr(false);
}
document.addEventListener("keydown", (e) => {
  if (e.target.matches && e.target.matches("input")) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code, I = S.item;
  if (k === "KeyM") toggleSide(); else if (k === "KeyQ") showQr($("qr").hidden); else if (k === "KeyF") full(); else if (k === "KeyZ") run({ a: "undo" });
  else if (k === "Escape") showQr(false); else if (k === "KeyT") run({ a: S.timer.run ? "tStop" : "tStart" }); else if (k === "KeyB") run({ a: "go", to: "board" });
  else if (k === "Space") { e.preventDefault(); if (S.screen !== "item" || !I) run({ a: "go", to: "board" }); else if (I.gen && I.stage === "ready") run({ a: "show" }); else if (I.stage !== "reveal" && (I.type === "ask" || I.gen)) run({ a: "reveal" }); else run({ a: "back" }); }
});
const full = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* ignore */ } };
document.addEventListener("fullscreenchange", draw);

// ── المزامنة ──
let ctl = 99999, bad = 0, linked = false;
async function mkRoom() { try { const r = await rpc("fs_create"); room = { key: r.key, seq: 0 }; dirty = true; save(); if (!$("qr").hidden) showQr(true); } catch (e) { /* نحاول بعدين */ } }
async function sync() {
  let wait = 420;
  try {
    if (!room.key) await mkRoom();
    if (room.key) {
      const st = dirty ? pub() : null; dirty = false; let r;
      try { r = await rpc("fs_sync", { p_key: room.key, p_after: room.seq, p_state: st }); } catch (e) { if (st) dirty = true; throw e; }
      bad = 0; if (!r.ok) { room = { key: "", seq: 0 }; } else {
        ctl = r.ctl; if (ctl < 6 && !linked) { linked = true; showQr(false); }
        for (const c of r.cmds) { if (c.s > room.seq) { room.seq = c.s; run(c.c); } }
      }
    } else wait = 3000;
  } catch (e) { bad++; wait = Math.min(4000, 700 * bad); }
  $("dot").hidden = bad < 3; setTimeout(sync, wait);
}
$("go").innerHTML = `<div><h1>أسرة الهجرة</h1><p>${resumed ? "رجّعنا لك اللعبة من وين ما وقفت." : "اضغط ابدأ، وبعدها امسح الباركود بجوالك."}</p><button type="button" id="g1">${resumed ? "كمّل" : "ابدأ"}</button>${resumed ? '<button type="button" class="g" id="g2">ابدأ من جديد</button>' : ""}</div>`;
const begin = (n) => { try { ax = ax || new (window.AudioContext || window.webkitAudioContext)(); ax.resume(); } catch (e) { /* ignore */ } if (n) { S = fresh(); changed(); } $("go").hidden = true; if (!document.fullscreenElement) full(); if (!linked) showQr(true); };
$("g1").onclick = () => begin(false); if ($("g2")) $("g2").onclick = () => begin(true);
draw(); sync();
try { if ("wakeLock" in navigator) { const w = () => navigator.wakeLock.request("screen").catch(() => {}); document.addEventListener("click", w, { once: true }); document.addEventListener("visibilitychange", () => { if (!document.hidden) w(); }); } } catch (e) { /* ignore */ }
