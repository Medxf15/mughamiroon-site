// شاشة العرض (اللاب توب). تشتغل لحالها بالماوس، ويتحكم فيها جوال المشرف بعد مسح الباركود.
import { CATS, DATA, VOTE, EYE, HOW, COLORS, LV } from "./family-data.js";
import { ic, ob, OBJ } from "./family-icons.js";
import { fresh, reduce } from "./family-core.js";
import { mountPanel } from "./family-panel.js";
import { rpc, live } from "./family-net.js";
import qrcode from "./qrcode-lib.js";

const $ = (i) => document.getElementById(i), LS = "usra-show-v2";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inkOn = (c) => (["#F28A2E", "#F2D43A", "#1FAF6B"].includes(c) ? "#14122b" : "#fff");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const VT = { n: "لو كنت مكانه", ic: "users", c: "#29378F", ink: "#fff" };
let S = null, room = { key: "", code: "", seq: 0 };
try { const o = JSON.parse(localStorage.getItem(LS) || "null"); if (o && Date.now() - o.at < 14 * 3600e3) { S = o.S; room = o.room; S.timer.run = false; S.ev = null; if (S.draw) S.draw.spin = false; if (S.item && S.item.st === "show") S.item.st = "ask"; } } catch (e) { /* ignore */ }
const resumed = !!S; if (!S) S = fresh();
let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(LS, JSON.stringify({ S, room, at: Date.now() })); } catch (e) { /* ignore */ } }, 250); };

// ── الصوت: مؤثرات قصيرة فقط ──
let ax = null, noise = null;
function tone(f, d, at = 0, v = 0.14, to = 0, type = "triangle") { if (!S.cfg.sound || !ax) return; const o = ax.createOscillator(), g = ax.createGain(), t = ax.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ax.destination); o.start(t); o.stop(t + d); }
function whoosh(d = 0.5, a = 400, b = 3200, v = 0.3) { if (!S.cfg.sound || !ax) return; if (!noise) { noise = ax.createBuffer(1, ax.sampleRate, ax.sampleRate); const x = noise.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ax.createBufferSource(), f = ax.createBiquadFilter(), g = ax.createGain(), t = ax.currentTime; s.buffer = noise; f.type = "bandpass"; f.Q.value = 1.4; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f).connect(g).connect(ax.destination); s.start(t); s.stop(t + d); }
const beep = (k) => ({ open: () => whoosh(0.35, 300, 1800), tick: () => tone(900, 0.05), good: () => { tone(1300, 0.12, 0, 0.2); tone(1700, 0.22, 0.13, 0.2); }, bad: () => { tone(190, 0.45, 0, 0.3, 110, "sawtooth"); }, arm: () => tone(500, 0.35, 0, 0.18, 1600), show: () => whoosh(0.5, 2400, 500), end: () => { tone(1250, 0.35, 0, 0.22, 0, "square"); tone(1250, 0.6, 0.45, 0.22, 0, "square"); }, win: () => { tone(1500, 0.18, 0, 0.2, 2300); tone(1500, 0.5, 0.24, 0.2, 2500); } }[k] || (() => {}))();

const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s); };
const left = () => (S.timer.run ? Math.max(0, (S.timer.end - Date.now()) / 1000) : S.timer.left);
const meta = (t) => CATS[t] || VT;

// ── ألعاب عين الصقر ──
const CUP = '<svg viewBox="0 0 100 110"><path d="M18 8h64l13 94a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill="#D9342B"/><path d="M15.500 28h69l3 20h-75z" fill="#fff"/><rect x="14" y="3" width="72" height="11" rx="5" fill="#F0665E"/></svg>';
function eyeHtml(I) {
  const g = I.gen, d = DATA.eye[I.id], st = I.st, end = st === "done", E = EYE[d.g];
  const grid = (n, c, s, f) => `<div class="gr" style="--s:calc(${s}*var(--u));grid-template-columns:repeat(${c},var(--s))">${Array.from({ length: n }, (_, i) => f(i)).join("")}</div>`;
  if (st === "ask" && d.g === "count") return `<h2>كم ${OBJ[g.t].n} بتطلع؟</h2><div class="one">${ob(g.t, "#F2D43A")}</div>`;
  if (st === "ask") return `<h2 class="xl">${E.t}</h2>${d.g === "seq" && g.rev ? '<div class="q s">بالعكس!</div>' : ""}`;
  if (d.g === "cups") return `<div class="cups" id="cups" style="--n:${g.n}"><i class="ball" id="cb">${ob(0, "#F28A2E")}</i>${Array.from({ length: g.n }, (_, i) => `<div class="cup" data-i="${i}">${CUP}${st !== "show" ? `<b>${i + 1}</b>` : ""}</div>`).join("")}</div>`;
  if (d.g === "track") return `<div class="trk" id="trk">${g.b.map((_, i) => `<i class="${end && i < g.k ? "hit" : ""}"><s>${st === "show" ? "" : g.num[i]}</s></i>`).join("")}</div>`;
  if (d.g === "stroop") return `<div class="stp n${g.w.length}">${g.w.map(([a, b, f]) => `<span class="${f ? "fr" : ""}" style="color:${COLORS[b][1]}">${COLORS[a][0]}${end ? `\u200c<small>${COLORS[f ? a : b][0]}</small>` : ""}</span>`).join("")}</div>`;
  if (d.g === "swap") {
    const [c, s] = { 8: [4, 14], 12: [6, 13.5], 18: [6, 9.4] }[g.n], at = (i) => (st === "show" ? i : i === g.a ? g.b : i === g.b ? g.a : i);
    return grid(g.n, c, s, (i) => `<div class="${end ? (i === g.a || i === g.b ? "hit" : "dm") : ""}">${ob(g.ids[at(i)], g.cols[at(i)])}${st === "show" ? "" : `<span class="nn">${i + 1}</span>`}</div>`);
  }
  if (d.g === "seq") {
    if (st === "show") return '<div class="sq" id="sq"></div>';
    if (st === "hide") return `<h2 class="xl">${g.rev ? "قولوها بالعكس!" : "وش الترتيب؟"}</h2>`;
    return `<div class="sl">${(g.rev ? g.s.slice().reverse() : g.s).map((i) => `<div style="background:${COLORS[i][1]};color:${inkOn(COLORS[i][1])}">${COLORS[i][0]}</div>`).join("")}</div>`;
  }
  const f = `<div class="bl m${g.mv}">${g.c.map(([i, c, p, x, y], q) => `<i class="${end ? (i === g.t ? "" : "dm") : ""}" style="left:${(p % 8) * 12.3 + 2 + x / 10}%;top:${Math.floor(p / 8) * 16.5 + 1 + y / 10}%;animation-delay:-${(q % 7) * 0.4}s">${ob(i, c)}</i>`).join("")}</div>`;
  return st === "show" ? f : st === "hide" ? `<h2 class="xl">كم ${OBJ[g.t].n}؟</h2>` : `${f}<div class="an ov">${g.k}</div>`;
}
let raf = 0, anim = [];
const tri = (p, v, t, m) => { const x = p + v * t, k = ((x % (2 * m)) + 2 * m) % (2 * m); return k < m ? k : 2 * m - k; };
function runEye() {
  cancelAnimationFrame(raf); anim.forEach(clearTimeout); anim = [];
  const I = S.item; if (S.screen !== "item" || !I || !I.gen) return; const g = I.gen, k = DATA.eye[I.id].g, at = (ms, f) => anim.push(setTimeout(f, ms));
  if (k === "seq" && I.st === "show") g.s.forEach((c, i) => { at(300 + i * g.ms, () => { const q = $("sq"); if (q) { q.style.background = COLORS[c][1]; q.style.color = inkOn(COLORS[c][1]); q.textContent = COLORS[c][0]; beep("tick"); } }); at(300 + i * g.ms + g.ms * 0.78, () => { const q = $("sq"); if (q) { q.style.background = ""; q.textContent = ""; } }); });
  if (k === "track" && I.st !== "ask") {
    const el = [...document.querySelectorAll("#trk i")], put = (t) => el.forEach((e, i) => { const [x, y, vx, vy] = g.b[i]; e.style.transform = `translate(${tri(x, vx, t, 920) * 0.08}em,${tri(y, vy, t, 330) * 0.08}em)`; });
    if (I.st !== "show") { put(g.run); return; }
    put(0); el.slice(0, g.k).forEach((e) => e.classList.add("lit"));
    const t0 = performance.now(); let off = false; const loop = (n) => { const t = (n - t0) / 1000 - 2.2; if (t > 0) { if (!off) { off = true; el.forEach((e) => e.classList.remove("lit")); } put(Math.min(t, g.run)); } if (t < g.run) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  }
  if (k === "cups" && I.st !== "ask") {
    const cs = [...document.querySelectorAll(".cup")], pos = cs.map((_, i) => i), box = $("cups"), ball = $("cb");
    const W = box.clientWidth / g.n, set = (e, p) => { e.style.transform = `translateX(${-p * W}px)`; }; cs.forEach((e, i) => set(e, i));
    const lift = (e, p, ms) => e.animate([{ transform: `translateX(${-p * W}px)` }, { transform: `translate(${-p * W}px,-62%)`, offset: 0.3 }, { transform: `translate(${-p * W}px,-62%)`, offset: 0.8 }, { transform: `translateX(${-p * W}px)` }], { duration: ms, easing: "ease-in-out" });
    if (I.st === "show") {
      set(ball, g.start); lift(cs[g.start], g.start, 1700); at(1650, () => { ball.style.opacity = 0; });
      g.sw.forEach(([a, b], i) => at(2000 + i * g.ms, () => { const i1 = pos.indexOf(a), i2 = pos.indexOf(b), mv = (e, f, t, y) => { e.style.zIndex = y > 0 ? 3 : 1; set(e, t); e.animate([{ transform: `translateX(${-f * W}px)` }, { transform: `translate(${(-(f + t) / 2) * W}px,${y}%)` }, { transform: `translateX(${-t * W}px)` }], { duration: g.ms * 0.88, easing: "ease-in-out" }); }; mv(cs[i1], a, b, 16); mv(cs[i2], b, a, -16); pos[i1] = b; pos[i2] = a; tone(300, 0.05, 0, 0.06); }));
    } else if (I.st === "done") { set(ball, g.at); cs[g.at].animate([{ transform: `translateX(${-g.at * W}px)` }, { transform: `translate(${-g.at * W}px,-62%)` }], { duration: 450, fill: "forwards", easing: "ease-out" }); } else ball.style.opacity = 0;
  }
}

// ── الأسئلة ──
let ph = { joined: [], plays: [] };
const pct = () => { const n = ph.plays.length || 1; return (v) => Math.round((ph.plays.filter((x) => +x[1] === v).length / n) * 100); };
const opts = (o, r, done, two) => { const p = S.phones && ph.plays.length ? pct() : null; return `<div class="op ${two ? "two" : ""}">${o.map((x, i) => `<div class="${done && r ? (i + 1 === r ? "y" : "z") : ""}">${p && (done || two) ? `<u style="width:${p(i + 1)}%"></u>` : ""}<b>${two ? "" : "أبج"[i]}</b><span>${esc(x)}</span>${p && (done || two) ? `<em>${p(i + 1)}%</em>` : ""}</div>`).join("")}</div>`; };
function itemHtml() {
  const I = S.item, d = I.t === "vote" ? VOTE[I.id] : DATA[I.t][I.id], T = meta(I.t), end = I.st === "done"; let b = "";
  const why = end && d.w ? `<div class="wy">${esc(d.w)}</div>` : "";
  if (I.t === "brain") b = `<div class="q">${d.q}</div>${opts(d.o, d.r, end)}${why}`;
  else if (I.t === "tf") b = `<div class="q">${d.q}</div>${opts(d.o, d.r, end, 1)}${why}`;
  else if (I.t === "vote") b = `<div class="q">${d.q}</div>${opts(d.o, 0, end, 1)}`;
  else if (I.t === "link") b = `<div class="wd">${d.words.map((w, i) => `<span style="animation-delay:${i * 0.18}s">${w}</span>`).join("")}</div>${end ? `<div class="an ${d.ans.length > 22 ? "m" : ""}">${esc(d.ans)}</div>` : I.opts ? opts(d.o, d.r, false) : '<div class="q s">وش يجمعهم؟</div>'}`;
  else if (I.t === "clue") b = end ? `<div class="an">${d.ans}</div><div class="cl sm">${d.c.map((x) => `<p>${x}</p>`).join("")}</div>` : `<div class="cl">${d.c.slice(0, I.step).map((x, i) => `<p class="${i === I.step - 1 ? "nw" : ""}"><b>${i + 1}</b>${x}</p>`).join("")}</div>`;
  else if (I.t === "know") b = `<div class="q l">${d.q}</div>`;
  else if (I.t === "field") b = `<h2 class="xl">${d.t}</h2><div class="tb md" id="tb">${mmss(left())}</div>`;
  else if (I.t === "num") b = `<div class="q">${d.q}</div>${end ? `<div class="nr" id="nr" data-r="${d.r}">0</div><div class="q s">${d.u}</div>` : '<div class="nr">؟</div>'}<div class="gs">${Object.entries(I.guess).filter(([i]) => S.teams[i]).map(([i, v]) => `<span class="${end && I.won.includes(+i) ? "w" : ""}" style="--c:${S.teams[i].c};--k:${inkOn(S.teams[i].c)}">${esc(S.teams[i].n)}<b>${end || !S.phones ? v : "…"}</b></span>`).join("")}</div>`;
  else b = eyeHtml(I);
  const tip = S.cfg.tips ? (I.t === "field" ? d.how : I.t === "eye" ? EYE[d.g].how : HOW[I.t]) : "";
  return `<div class="it ${I.st}" style="--c:${T.c};--k:${T.ink}"><div class="ih">${ic(T.ic)}<span>${T.n}</span>${I.lv ? `<small>${LV[I.lv]}</small>` : ""}${I.dbl ? '<small class="d">دبل</small>' : ""}${S.phones && ph.plays.length && !end ? `<small>جاوب ${ph.plays.length} جوال</small>` : ""}<em id="ip">${I.pts || ""}</em><span class="t" id="ht"></span></div><div class="tbar"><i id="hb"></i></div><div class="ib">${I.st === "steal" ? '<div class="stl">فرصة السرقة!</div>' : ""}${b}${tip ? `<div class="tip">${esc(tip)}</div>` : ""}</div></div>`;
}
const playQr = () => { if (!room.code) return ""; const c = qrcode(0, "M"); c.addData(new URL("usra-play.html#" + room.code, location.href).href); c.make(); return `<div class="pq">${c.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}<b>العب بجوالك</b><small>${ph.joined.reduce((s, x) => s + x[1], 0)} جوال دخل</small></div>`; };
const V = {
  home: () => `<div class="home"><div><img src="assets/mahara-color.png" alt="نادي مهارة"><h1>أسرة الهجرة</h1><div class="w">${Object.values(CATS).map((t, i) => `<i style="background:${t.c};color:${t.ink};animation-delay:${i * 0.12}s">${ic(t.ic)}</i>`).join("")}</div></div>${S.phones ? playQr() : ""}</div>`,
  dark: () => '<div class="home"><h1>أسرة الهجرة</h1></div>',
  quiet: () => '<div class="qt"><i></i><b id="qn">5</b><p>العيون على الشاشة</p></div>',
  board: () => { const c = Object.keys(CATS).filter((k) => S.cfg.cats[k] && S.board.some((b) => b.t === k)); return `<div class="bd c${c.length}" style="grid-template-columns:repeat(${c.length},1fr)">${c.map((k) => `<div class="ct" style="background:${CATS[k].c};color:${CATS[k].ink}">${ic(CATS[k].ic)}<span>${CATS[k].n}</span></div>`).join("")}${[1, 2, 3].map((lv) => c.map((k) => { const n = S.board.findIndex((b) => b.t === k && b.lv === lv), b = S.board[n]; return b.open ? `<div class="bt o" ${b.by >= 0 && S.teams[b.by] ? `style="--c:${S.teams[b.by].c}"` : ""}>${b.by >= 0 ? ic("check") : ""}</div>` : `<button type="button" class="bt" data-n="${n}">${lv * 100}</button>`; }).join("")).join("")}</div>`; },
  item: () => (S.item ? itemHtml() : V.home()),
  draw: () => { const D = S.draw; if (!D) return V.home(); return `<div class="ce"><div class="l">${{ team: "مين عليه الدور؟", num: "الرقم الفايز", game: "وش بتلعبون؟", dish: "طبق الليلة" }[D.k]}</div><div id="dv" class="v ${D.k === "num" ? "n" : D.val.length > 16 ? "x" : ""} ${D.spin ? "" : "ok"}" ${D.col && !D.spin ? `style="color:${D.col === "#0A64E6" && !S.cfg.light ? "#7FB2FF" : D.col}"` : ""}>${D.spin ? "…" : esc(D.val)}</div><div class="l">${D.spin ? "&nbsp;" : esc(D.sub)}</div></div>`; },
  timer: () => `<div class="ce"><div class="l">${esc(S.timer.label)}</div><div class="tb" id="tb">${mmss(left())}</div></div>`,
  hall: () => { const h = S.hall, ok = h.sum >= h.goal; return `<div class="ce"><div class="l">${ok ? "وصلنا الهدف! الصالة كلها فازت" : "هدف واحد للكل"}</div><div class="v n">${h.sum}</div><div class="l">من ${h.goal}</div><div class="br"><i style="transform:scaleX(${Math.min(1, h.sum / h.goal)})"></i></div></div>`; },
  result: () => { const m = Math.max(1, ...S.teams.map((t) => t.p)), w = S.teams.filter((t) => t.p === m), any = S.teams.some((t) => t.p); return `<div class="ce"><div class="v x wt">${!any ? "نتيجة الليلة" : w.length > 1 ? "تعادل، والكل فايز!" : "مبروك " + esc(w[0].n)}</div><div class="rs">${S.teams.map((t) => `<div style="--c:${t.c}"><b data-up="${t.p}">0</b><i style="height:${6 + (t.p / m) * 56}%"></i>${esc(t.n)}</div>`).join("")}</div></div>`; },
};

// ── النقاط: تطير للفريق، ثم تعدّ قدام الناس ──
let shown = [], ftKey = "", evSeen = "", hold = 0;
const roll = (el, a, b, ms, fmt) => { const t0 = performance.now(), f = (n) => { const k = Math.min(1, (n - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = fmt ? fmt(a + (b - a) * e) : Math.round(a + (b - a) * e); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
function foot() {
  const on = S.cfg.scores && ["board", "item"].includes(S.screen), f = $("ft"), key = S.teams.map((t) => t.n + t.c).join() + on;
  if (key !== ftKey) {
    ftKey = key; f.hidden = !on; shown = S.teams.map((t) => t.p);
    f.innerHTML = `<div class="race">${S.teams.map((t) => `<i style="background:${t.c}"></i>`).join("")}</div><div class="tm">${S.teams.map((t) => `<div class="tb1" style="--c:${t.c};--k:${inkOn(t.c)}"><span>${esc(t.n)}</span><small></small><b>${t.p}</b></div>`).join("")}</div>`;
  }
  const act = S.screen === "item" && S.item ? S.item.ans : S.turn, sum = S.teams.reduce((s, t) => s + t.p, 0);
  f.querySelectorAll(".tb1").forEach((e, i) => { const it = S.screen === "item" && S.item, dn = it && S.item.st === "done"; const o = !dn && (act === i) && !(it && ["field", "num", "vote"].includes(it.t)); e.classList.toggle("on", !!o); e.classList.toggle("out", !!(it && it.out.includes(i) && !dn)); e.querySelector("small").textContent = o ? (it ? (it.st === "steal" ? "اسرقوها!" : "جوابكم") : S.arm ? "دبل!" : "دوركم") : ""; });
  f.querySelectorAll(".race i").forEach((e, i) => { e.style.flexGrow = sum ? Math.max(0.02, S.teams[i].p / sum) : 1; });
  if (Date.now() > hold) S.teams.forEach((t, i) => { if (shown[i] !== t.p) { const e = f.querySelectorAll(".tb1 b")[i]; if (e) roll(e, shown[i], t.p, 500); shown[i] = t.p; } });
}
const say = (h, c, ms, cls) => { const e = document.createElement("div"); e.className = "say " + (cls || ""); e.innerHTML = h; if (c) { e.style.background = c; e.style.color = inkOn(c); } $("fx").append(e); setTimeout(() => e.remove(), ms || 1700); };
function confetti(c) { if (calm) return; const b = document.createElement("div"); b.className = "cf"; const col = [c, c, "#F2D43A", "#fff"]; for (let i = 0; i < 36; i++) { const a = Math.random() * 6.283, r = 20 + Math.random() * 45; b.insertAdjacentHTML("beforeend", `<i style="background:${col[i % 4]};--x:${Math.cos(a) * r}vw;--y:${Math.sin(a) * r * 0.6}vh;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * 0.12}s"></i>`); } $("fx").append(b); setTimeout(() => b.remove(), 1900); }
function playEv() {
  const E = S.ev; if (!E || E.id === evSeen) return; evSeen = E.id;
  const bx = [...document.querySelectorAll(".tb1")];
  if (E.k === "wrong") { document.body.classList.add("shake"); setTimeout(() => document.body.classList.remove("shake"), 500); say("مو هذا!", "#7A1620", 1100); return; }
  if (E.k === "say") { const t = S.teams[E.t[0]]; say(`${esc(t.n)}<b>${esc(E.msg)}</b>`, t.c, 1500); return; }
  if (E.k !== "pts") return;
  hold = Date.now() + 1500; const plus = E.v > 0;
  E.t.forEach((i, q) => {
    const t = S.teams[i], tg = bx[i]; if (!t) return; const from = shown[i] ?? t.p;
    const land = () => { if (!tg || !tg.isConnected) return; shown[i] = S.teams[i].p; roll(tg.querySelector("b"), from, S.teams[i].p, plus ? 900 : 350); tg.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 480 }); if (plus) for (let k = 0; k < 9; k++) tone(700 + k * 70, 0.05, k * 0.09, 0.09); };
    if (!plus || !tg || $("ft").hidden || calm) { land(); return; }
    const e = document.createElement("div"); e.className = "fly"; e.style.cssText = `background:${t.c};color:${inkOn(t.c)}`; e.innerHTML = `${E.note ? `<small>${esc(E.note)}</small>` : ""}+${E.v}`; $("fx").append(e);
    const r = tg.getBoundingClientRect(), x = r.left + r.width / 2 - innerWidth / 2, y = r.top + r.height / 2 - innerHeight / 2, sx = E.t.length > 1 ? (q - (E.t.length - 1) / 2) * -innerWidth * 0.2 : 0;
    whoosh(0.9, 500, 2600, 0.2);
    e.animate([{ transform: `translate(-50%,-50%) translate(${sx}px,0) scale(.2)`, opacity: 0 }, { transform: `translate(-50%,-50%) translate(${sx}px,0) scale(1.1)`, opacity: 1, offset: 0.22 }, { transform: `translate(-50%,-50%) translate(${sx}px,0) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(.22)`, opacity: 0.9 }], { duration: 1150, easing: "cubic-bezier(.4,0,.3,1)", fill: "forwards" }).onfinish = () => { e.remove(); land(); };
  });
  if (plus && E.t.length === 1) confetti(S.teams[E.t[0]].c);
  if (E.lead >= 0) setTimeout(() => { const t = S.teams[E.lead]; if (t) { say(`${esc(t.n)}<b>في الصدارة!</b>`, t.c, 2000, "lead"); beep("arm"); } }, 2000);
}

let last = "", lastId = "";
function draw() {
  const cls = (S.cfg.light ? "lt" : "dk") + ($("side").hidden ? "" : " sd") + (document.body.classList.contains("shake") ? " shake" : ""); if (document.body.className !== cls) document.body.className = cls;
  if (S.screen === "quiet" && !$("st").querySelector(".qt")) last = "";
  const html = (V[S.screen] || V.home)();
  if (html !== last) {
    const id = S.screen === "item" && S.item ? "i" + S.item.n : S.screen, same = lastId === id; lastId = id;
    $("st").innerHTML = html; last = html; $("st").classList.toggle("same", same); runEye();
    const nr = $("nr"); if (nr && nr.dataset.r) { if (!draw.nr || draw.nr !== id) { draw.nr = id; roll(nr, 0, +nr.dataset.r, 2100); for (let k = 0; k < 16; k++) tone(500 + k * 40, 0.04, k * 0.13, 0.08); } else nr.textContent = nr.dataset.r; }
    if (S.screen === "result" && !same) { document.querySelectorAll("[data-up]").forEach((e) => roll(e, 0, +e.dataset.up, 2200)); const m = Math.max(...S.teams.map((t) => t.p)), w = S.teams.find((t) => t.p === m); if (m > 0) setTimeout(() => { if (S.screen === "result") { confetti(w.c); confetti(w.c); beep("win"); } }, 2300); }
    if (S.screen === "result" && same) document.querySelectorAll("[data-up]").forEach((e) => { e.textContent = e.dataset.up; });
  }
  playEv(); foot(); tickUi();
}
let lastSec = -1;
function tickUi() {
  const T = S.timer, l = left(), low = l <= 5 && (T.run || T.done), h = $("ht"), b = $("tb"), bar = $("hb");
  if (h) { const t = S.item && S.item.t !== "field" && (T.run || T.done) ? mmss(l) : ""; if (h.textContent !== t) h.textContent = t; h.classList.toggle("low", low); }
  if (bar) { bar.style.transform = `scaleX(${T.run || T.done ? l / T.total : 0})`; bar.classList.toggle("low", low); }
  if (b) { const t = mmss(l); if (b.textContent !== t) b.textContent = t; b.classList.toggle("low", low); }
  const q = $("qn"); if (q) { const n = 5 - Math.floor((Date.now() - S.quiet) / 1000), t = n > 0 ? String(n) : ""; if (q.textContent !== t) q.textContent = t; }
  if (T.run) {
    const s = Math.ceil(l); if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) beep("tick"); }
    if (l <= 0) { beep("end"); if (T.rep && S.screen !== "item") { T.left = T.total; T.end = Date.now() + T.total * 1000; } else { T.run = false; T.left = 0; T.done = true; } changed(); }
  }
}
setInterval(tickUi, 125);
let spinT = 0; setInterval(() => { const D = S.draw, e = $("dv"); if (!D || !D.spin || S.screen !== "draw" || !e) return; spinT++; const pool = D.k === "num" ? null : D.k === "team" ? S.teams.map((t) => t.n) : D.k === "game" ? DATA.field.map((m) => m.t) : ["كبسة", "سمبوسة", "كيك", "حمص", "قهوة", "لقيمات", "فطاير", "عصير"]; e.textContent = pool ? pool[spinT % pool.length] : 1 + Math.floor(Math.random() * D.max); if (spinT % 2) beep("tick"); }, 110);

// ── الأوامر والاتصال ──
let dirty = true, panel = null, net = null, stT = 0; const done = new Set();
const pub = () => ({ ...S, ph: { j: ph.joined, n: ph.plays.length }, timer: { ...S.timer, left: left() } });
function changed() { dirty = true; save(); draw(); if (panel && !$("side").hidden) panel.set(pub()); clearTimeout(stT); stT = setTimeout(() => { if (net) net.send("state", { s: pub(), t: Date.now() }); }, 25); }
const fx = { beep, change: changed, after: (ms, f) => setTimeout(f, ms), dishes: async () => (await rpc("potluck_public")).map((x) => x.dish) };
function run(c) {
  if (c._) { if (done.has(c._)) return; done.add(c._); if (done.size > 300) done.delete(done.values().next().value); }
  if (c.a === "phWin") { const r = phoneBest(); if (!r) return; c = { a: "right", i: r - 1 }; }
  if (c.a === "reveal" && S.phones && S.item && S.item.t === "num") S.teams.forEach((_, i) => { if (S.item.guess[i] == null) { const v = ph.plays.filter((x) => x[0] === i).map((x) => +x[1]).sort((a, b) => a - b); if (v.length) S.item.guess[i] = v[v.length >> 1]; } });
  const r = S.rnd; try { reduce(S, c, fx); } catch (e) { console.error(e); } if (S.rnd !== r) ph.plays = [];
  changed();
}
// الفريق صاحب أعلى نسبة إجابات صحيحة بالجوالات (رقمه + 1)
function phoneBest() { const I = S.item, d = I && DATA[I.t] && DATA[I.t][I.id]; if (!d || !d.o) return 0; let b = 0, m = -1; S.teams.forEach((_, i) => { const v = ph.plays.filter((x) => x[0] === i); if (!v.length) return; const p = v.filter((x) => +x[1] === d.r).length / v.length; if (p > m) { m = p; b = i + 1; } }); return m > 0 ? b : 0; }
$("st").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) run({ a: "pick", n: +b.dataset.n }); });
function toggleSide() { const s = $("side"); s.hidden = !s.hidden; draw(); if (!s.hidden) { if (!panel) panel = mountPanel(s, run); panel.set(pub()); } }
$("cog").innerHTML = ic("settings"); $("cog").onclick = toggleSide;
function showQr(on) {
  const q = $("qr"); q.hidden = !on; if (!on) return;
  let code = "<p>ما فيه اتصال بالنت الحين. تقدر تتحكم من اللاب توب.</p>";
  if (room.key) { const c = qrcode(0, "M"); c.addData(new URL("usra-remote.html#" + room.key, location.href).href); c.make(); code = c.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  q.innerHTML = `<div class="bx1">${code}<div><h2>للمشرف فقط</h2><p>امسحه بجوالك ويصير جوالك لوحة التحكم. تختفي هذي الشاشة أول ما يتصل.</p><button type="button" class="g" id="qx">كمّل من اللاب توب</button></div></div>`;
  $("qx").onclick = () => showQr(false);
}
document.addEventListener("keydown", (e) => {
  if (e.target.matches && e.target.matches("input")) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code, I = S.item;
  if (k === "KeyM") toggleSide(); else if (k === "KeyQ") showQr($("qr").hidden); else if (k === "KeyF") full(); else if (k === "KeyZ") run({ a: "undo" });
  else if (k === "Escape") showQr(false); else if (k === "KeyT") run({ a: S.timer.run ? "tStop" : "tStart" }); else if (k === "KeyB") run({ a: "go", to: "board" }); else if (k === "KeyH") run(S.screen === "quiet" ? { a: "unquiet" } : { a: "go", to: "quiet" });
  else if (k === "Space") { e.preventDefault(); if (S.screen !== "item" || !I) run({ a: "go", to: "board" }); else if (I.gen && I.st === "ask") run({ a: "show" }); else if (I.st !== "done" && !["field", "know", "vote"].includes(I.t)) run({ a: "reveal" }); else run({ a: "back" }); }
});
const full = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* ignore */ } };
addEventListener("resize", () => { last = ""; draw(); });

// وش يشوف جوال الأسرة (بدون الجواب)
function famView() {
  const I = S.item, v = { n: S.rnd, t: S.teams.map((t) => [t.n, t.c]), m: "wait" }; if (!S.phones) return { m: "off" };
  if (S.screen === "item" && I && I.st === "ask") { const d = I.t === "vote" ? VOTE[I.id] : DATA[I.t][I.id]; if (I.t === "num") v.m = "num"; else if (d.o && (I.t !== "link" || I.opts)) { v.m = "opt"; v.o = d.o; } }
  return v;
}
let ctl = 99999, bad = 0, linked = false, lastPub = "";
async function mkRoom() { try { const r = await rpc("fs_create"); room = { key: r.key, code: r.code || "", seq: 0 }; dirty = true; lastPub = ""; save(); if (!$("qr").hidden) showQr(true); } catch (e) { /* نحاول بعدين */ } }
const connect = () => { if (net || !room.key) return; net = live(room.key, (e, p) => { if (e === "cmd" && p && p.a) { onCtl(); run(p); } else if (e === "hi") { onCtl(); changed(); } }); };
const onCtl = () => { ctl = 0; if (!linked) { linked = true; showQr(false); } };
async function sync() {
  let wait = net && net.up() ? (S.phones ? 900 : 1500) : 450;
  try {
    if (!room.key) await mkRoom();
    if (room.key) {
      connect(); const st = dirty ? pub() : null, fv = JSON.stringify(famView()), fp = fv !== lastPub ? JSON.parse(fv) : null; dirty = false; let r;
      try { r = await rpc("fs_sync2", { p_key: room.key, p_after: room.seq, p_rnd: S.phones ? S.rnd : 0, p_state: st, p_pub: fp }); } catch (e) { if (st) dirty = true; throw e; }
      bad = 0; if (!r.ok) { if (net) net.close(); net = null; room = { key: "", code: "", seq: 0 }; } else {
        if (fp) lastPub = fv; ctl = r.ctl; if (ctl < 6) onCtl();
        for (const c of r.cmds) if (c.s > room.seq) { room.seq = c.s; run(c.c); }
        if (S.phones) { const a = JSON.stringify([r.joined, r.plays]); if (a !== sync.a && (r.plays.length >= ph.plays.length || !r.plays.length)) { sync.a = a; ph = { joined: r.joined, plays: r.plays }; changed(); } }
      }
    } else wait = 3000;
  } catch (e) { bad++; wait = Math.min(4000, 700 * bad); }
  $("dot").hidden = bad < 3; setTimeout(sync, wait);
}
$("go").innerHTML = `<div><h1>أسرة الهجرة</h1><p>${resumed ? "رجّعنا لك اللعبة من وين ما وقفت." : "اضغط ابدأ، وبعدها امسح الباركود بجوالك."}</p><button type="button" id="g1">${resumed ? "كمّل" : "ابدأ"}</button>${resumed ? '<button type="button" class="g" id="g2">ابدأ من جديد</button>' : ""}</div>`;
const begin = (n) => { try { ax = ax || new (window.AudioContext || window.webkitAudioContext)(); ax.resume(); } catch (e) { /* ignore */ } if (n) { S = fresh(); ftKey = ""; changed(); } $("go").hidden = true; if (!document.fullscreenElement) full(); if (!linked) showQr(true); };
$("g1").onclick = () => begin(false); if ($("g2")) $("g2").onclick = () => begin(true);
draw(); sync();
try { if ("wakeLock" in navigator) { const w = () => navigator.wakeLock.request("screen").catch(() => {}); document.addEventListener("click", w, { once: true }); document.addEventListener("visibilitychange", () => { if (!document.hidden) w(); }); } } catch (e) { /* ignore */ }
