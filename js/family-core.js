// منطق لعبة «أسرة الهجرة» — النسخة 2. الشاشة هي المرجع، والجوال يرسل أوامر فقط.
import { CATS, MODE, DATA, VOTE, PRESETS, COLORS } from "./family-data.js";
import { OBJ } from "./family-icons.js";

const rnd = (n) => Math.floor(Math.random() * n);
export const shuffle = (x) => { const b = x.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const KEYS = Object.keys(CATS);
const PAL = ["#E6297A", "#0A64E6", "#1FAF6B", "#F28A2E", "#7B4DD8", "#0FA3B1", "#D9342B", "#C79A00"];
export const mkTeams = (p) => PRESETS[p].t.map(([n, c]) => ({ n, c, p: 0, x2: 1, ps: 1 }));
export const freshTimer = () => ({ total: 30, left: 30, run: false, end: 0, label: "الوقت", rep: false, done: false });
const mkBoard = (S) => { const c = KEYS.filter((k) => S.cfg.cats[k]); return (c.length ? c : ["brain"]).flatMap((t) => [1, 2, 3].map((lv) => ({ t, lv, open: false, by: -1 }))); };

export function fresh() {
  const S = {
    screen: "home", preset: "kids", teams: mkTeams("kids"), turn: 0, arm: false,
    cfg: { cats: { brain: true, link: true, clue: true, eye: true, know: true, field: true, tf: false, num: false }, scores: true, light: false, sound: true, tips: false },
    board: [], item: null, used: Object.fromEntries([...KEYS, "vote"].map((k) => [k, []])),
    timer: freshTimer(), hall: { sum: 0, goal: 500 }, draw: null, ev: null, quiet: 0, phones: false, rnd: 0,
  };
  S.board = mkBoard(S);
  return S;
}
export const src = (t) => (t === "vote" ? VOTE : DATA[t]);
function nextId(S, t, lv, not) {
  const all = src(t).map((d, i) => [d, i]).filter(([d]) => !lv || !d.lv || d.lv === lv).map(([, i]) => i);
  let free = all.filter((i) => !S.used[t].includes(i));
  if (!free.length) { S.used[t] = S.used[t].filter((i) => !all.includes(i)); free = all.filter((i) => i !== not); if (!free.length) free = all; }
  return free[rnd(free.length)];
}


function gen({ g, lv }) {
  if (g === "cups") {
    const n = [0, 3, 4, 5][lv], k = [0, 7, 11, 15][lv], ms = [0, 560, 430, 330][lv], start = rnd(n), sw = []; let at = start, prev = "";
    while (sw.length < k) { const a = rnd(n), b = rnd(n); if (a === b) continue; const q = [Math.min(a, b), Math.max(a, b)].join(); if (q === prev) continue; prev = q; sw.push([a, b]); at = at === a ? b : at === b ? a : at; }
    return { n, sw, ms, start, at, show: 2.2 + (k * ms) / 1000, ans: `الكاسة رقم ${at + 1} (من اليمين)` };
  }
  if (g === "track") {
    const n = [0, 7, 10, 13][lv], k = [0, 2, 3, 4][lv], sp = [0, 210, 270, 330][lv], run = [0, 6, 8, 10][lv]; let b = [];
    // نعيد التوزيع لين تكون الكور متباعدة لحظة الوقوف، عشان الأرقام تنقرأ
    const T = (p, v, m) => { const x = (((p + v * run) % (2 * m)) + 2 * m) % (2 * m); return x < m ? x : 2 * m - x; };
    const far = () => { const q = b.map(([x, y, vx, vy]) => [T(x, vx, 920), T(y, vy, 330)]); return q.every((u, i) => q.every((w, j) => i >= j || Math.hypot(u[0] - w[0], u[1] - w[1]) > 88)); };
    for (let z = 0; z < 4000 && (!b.length || !far()); z++) { b = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.8 + Math.random() * 0.4); b.push([40 + ((i % 5) * 215 + rnd(60)), 30 + Math.floor(i / 5) * 125 + rnd(40), Math.round(Math.cos(a) * v), Math.round(Math.sin(a) * v)]); } }
    const num = shuffle(b.map((_, i) => i + 1));
    return { b, k, num, run, show: 2.4 + [0, 6, 8, 10][lv], ans: "الأرقام " + num.slice(0, k).sort((x, y) => x - y).join("، ") };
  }
  if (g === "stroop") {
    const n = [0, 8, 12, 16][lv], w = []; let p = -1;
    while (w.length < n) { const a = rnd(5), b = rnd(5); if (a === b || b === p) continue; p = b; w.push([a, b, lv === 3 && rnd(4) === 0 ? 1 : 0]); }
    return { w, show: 0, ans: w.map(([a, b, f]) => COLORS[f ? a : b][0]).join("، ") };
  }
  if (g === "swap") {
    const n = [0, 8, 12, 18][lv], ids = shuffle(OBJ.map((_, i) => i)).slice(0, n), cols = ids.map(() => PAL[rnd(PAL.length)]);
    const a = rnd(n); let b = rnd(n); while (b === a) b = rnd(n);
    return { n, ids, cols, a, b, show: [0, 9, 10, 12][lv], ans: `رقم ${Math.min(a, b) + 1} ورقم ${Math.max(a, b) + 1}` };
  }
  if (g === "seq") {
    const n = [0, 5, 6, 7][lv], ms = [0, 950, 850, 700][lv], s = [];
    while (s.length < n) { const c = rnd(5); if (s[s.length - 1] !== c) s.push(c); }
    const rev = lv > 1; return { s, ms, rev, show: (n * ms) / 1000 + 0.6, ans: (rev ? s.slice().reverse() : s).map((i) => COLORS[i][0]).join(" ← ") };
  }
  const k = [0, 9, 13, 18][lv] + rnd(5), extra = [0, 8, 14, 20][lv], [t, ...o] = shuffle([0, 2, 9, 10, 17, 18, 11, 19]).slice(0, [0, 3, 4, 5][lv]);
  const c = shuffle([...Array(k).fill(t), ...Array.from({ length: extra }, () => o[rnd(o.length)])]).map((i) => [i, rnd(PAL.length)]);
  const slot = shuffle(Array.from({ length: 48 }, (_, i) => i)).slice(0, c.length);
  return { t, k, c: c.map(([i, p], q) => [i, PAL[p], slot[q], rnd(30) - 15, rnd(24) - 12]), mv: lv > 1 ? lv : 0, show: [0, 6, 7, 8][lv], ans: `${k} (${OBJ[t].n})` };
}

export function openItem(S, t, id, from, lv, cell) {
  if (id == null) id = nextId(S, t, lv, S.item && S.item.t === t ? S.item.id : -1);
  const d = src(t)[id]; if (!d) return;
  if (!S.used[t].includes(id)) S.used[t].push(id);
  const dbl = S.arm && t !== "vote"; S.arm = false;
  if (dbl) S.teams[S.turn].x2 = 0;
  const base = t === "vote" ? 0 : (d.lv || 1) * 100 * (dbl ? 2 : 1);
  S.item = { t, id, from, cell: cell == null ? -1 : cell, lv: d.lv || 0, base, pts: base, dbl, st: "ask", ans: S.turn, out: [], won: [], step: 1, opts: t !== "link", guess: {}, tie: false, gen: t === "eye" ? gen(d) : null, n: Date.now() };
  S.timer = { ...freshTimer(), total: d.s || (t === "brain" ? 40 : t === "field" ? 30 : 25) }; S.timer.left = S.timer.total;
  S.screen = "item"; S.rnd++;
}

const hist = [];
const NOUNDO = new Set(["undo", "sound"]);
export function reduce(S, c, fx) {
  if (c.a === "undo") { const p = hist.pop(); if (p) { const o = JSON.parse(p), r = S.rnd; Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, o); S.rnd = r + 1; S.ev = null; S.timer.run = false; if (S.draw) S.draw.spin = false; } return; }
  if (!NOUNDO.has(c.a)) { hist.push(JSON.stringify(S)); if (hist.length > 40) hist.shift(); }
  const T = S.timer, I = S.item, now = Date.now();
  const stop = () => { if (T.run) { T.left = Math.max(0, (T.end - now) / 1000); T.run = false; } };
  const start = () => { if (T.left <= 0) T.left = T.total; T.end = now + T.left * 1000; T.run = true; T.done = false; };
  const setT = (s, go) => { T.run = false; T.done = false; T.total = T.left = s; if (go) start(); };
  const event = (k, x) => { S.ev = { id: now + "-" + rnd(1e6), k, ...x }; };
  const top = () => { const m = Math.max(...S.teams.map((t) => t.p)), w = S.teams.map((t, i) => (t.p === m ? i : -1)).filter((i) => i >= 0); return m > 0 && w.length === 1 ? w[0] : -1; };
  const give = (list, v, note) => { const a = top(); list.forEach((i) => { S.teams[i].p = Math.max(0, S.teams[i].p + v); }); const b = top(); event("pts", { t: list, v, note: note || "", lead: v > 0 && b >= 0 && b !== a && a >= 0 && list.includes(b) ? b : -1 }); };
  const leave = () => { stop(); if (I && I.from === "board") { S.screen = "board"; S.turn = (S.turn + 1) % S.teams.length; } else S.screen = "home"; S.item = null; };
  switch (c.a) {
    case "go": stop(); if (["home", "board", "timer", "hall", "result", "draw", "dark", "quiet"].includes(c.to)) { if (c.to === "quiet") { S.quiet = now; if (S.screen !== "quiet") S.back = S.screen; } S.screen = c.to; if (c.to === "timer" && T.done) { T.left = T.total; T.done = false; } } break;
    case "unquiet": S.screen = S.back && (S.back !== "item" || I) ? S.back : "board"; break;
    case "pick": { const b = S.board[c.n]; if (!b || b.open) break; b.open = true; openItem(S, b.t, null, "board", b.lv, c.n); fx.beep("open"); break; }
    case "pickAny": { const f = S.board.map((b, i) => (b.open ? -1 : i)).filter((i) => i >= 0); if (f.length) { const n = f[rnd(f.length)], b = S.board[n]; b.open = true; openItem(S, b.t, null, "board", b.lv, n); fx.beep("open"); } break; }
    case "arm": if (S.teams[S.turn].x2) { S.arm = !S.arm; if (S.arm) { event("say", { t: [S.turn], msg: "دبل!" }); fx.beep("arm"); } } break;
    case "open": { const k = c.t && (CATS[c.t] || c.t === "vote") ? c.t : KEYS[rnd(KEYS.length)]; stop(); openItem(S, k, Number.isInteger(c.id) ? c.id : null, "single", c.lv); fx.beep("open"); break; }
    case "swap": if (I) { stop(); const { t, lv, from, cell, dbl, ans } = I; if (dbl) { S.arm = true; } openItem(S, t, null, from, lv, cell); S.item.ans = ans; } break;
    case "back": leave(); break;
    case "nextTurn": S.turn = (S.turn + 1) % S.teams.length; S.arm = false; break;
    case "turn": if (S.teams[c.i]) { S.turn = c.i; S.arm = false; if (I && I.st !== "done") I.ans = c.i; } break;
    case "ans": if (I && S.teams[c.i]) { I.ans = c.i; if (I.st === "steal") { setT(10, true); fx.beep("arm"); } } break;
    case "opts": if (I) I.opts = !I.opts; break;
    case "tips": S.cfg.tips = !S.cfg.tips; break;
    case "show": {
      if (!I || !I.gen) break; I.st = "show"; I.run = (I.run || 0) + 1; const id = I.run, n = I.n;
      if (I.gen.show) fx.after(I.gen.show * 1000, () => { const J = S.item; if (J && J.n === n && J.st === "show" && J.run === id) { J.st = "hide"; fx.beep("open"); fx.change(); } });
      else start();
      break;
    }
    case "step": if (I && I.t === "clue") { const L = DATA.clue[I.id].c.length; if (I.step < L) { I.step++; I.pts = Math.max(I.base / 5, Math.round((I.base * (1 - (I.step - 1) / L)) / 10) * 10); fx.beep("open"); } } break;
    case "reveal": if (I) {
      stop(); I.st = "done"; fx.beep("show");
      if (I.t === "num") { const r = DATA.num[I.id].r, g = Object.entries(I.guess).map(([i, v]) => [+i, Math.abs(v - r)]).filter(([i]) => S.teams[i]); if (g.length && !I.won.length) { const m = Math.min(...g.map((x) => x[1])), w = g.filter((x) => x[1] === m).map((x) => x[0]); I.won = w; fx.after(2300, () => { if (S.item && S.item.n === I.n) { give(w, I.pts, m === 0 ? "بالضبط!" : "الأقرب"); fx.beep("good"); fx.change(); } }); } }
    } break;
    case "guess": if (I && I.t === "num" && S.teams[c.i]) { if (c.v === "" || c.v == null || !isFinite(+c.v)) delete I.guess[c.i]; else I.guess[c.i] = +c.v; } break;
    case "right": { if (!I) break; const i = c.i != null ? c.i : I.ans; if (!S.teams[i]) break; stop(); const st = I.st === "steal"; I.st = "done"; I.won.push(i); if (I.cell >= 0 && S.board[I.cell]) S.board[I.cell].by = i; give([i], I.pts, st ? "سرقة!" : ""); fx.beep("good"); break; }
    case "wrong": {
      if (!I) break; if (!I.out.includes(I.ans)) I.out.push(I.ans);
      const rest = S.teams.map((_, i) => i).filter((i) => !I.out.includes(i));
      event("wrong", { t: [I.ans] }); fx.beep("bad"); stop();
      if (MODE[I.t] !== "ans" || !rest.length) { I.st = "done"; break; }
      I.st = "steal"; I.ans = rest.length === 1 ? rest[0] : -1; setT(10, I.ans >= 0); break;
    }
    case "pass": { const t = S.teams[S.turn]; if (I && I.st === "ask" && t.ps && I.ans === S.turn) { t.ps = 0; const i = c.i != null ? c.i : (S.turn + 1) % S.teams.length; I.ans = i; event("say", { t: [i], msg: "تحدّوكم!" }); fx.beep("arm"); } break; }
    case "pts": if (I) I.pts = Math.max(0, Math.min(1000, c.v)); break;
    case "add": if (S.teams[c.i]) { give([c.i], c.v, c.note); fx.beep(c.v > 0 ? "good" : "tick"); } break;
    case "addAll": give(S.teams.map((_, i) => i), c.v, c.note); fx.beep("good"); break;
    case "tStart": start(); break;
    case "tStop": stop(); break;
    case "tSet": setT(Math.max(3, Math.min(3600, c.s)), false); break;
    case "tAdd": { const l = T.run ? (T.end - now) / 1000 : T.left, v = Math.max(1, l + c.s); T.left = v; if (T.run) T.end = now + v * 1000; T.total = Math.max(T.total, Math.ceil(v)); T.done = false; break; }
    case "tLabel": T.label = String(c.v || "الوقت").slice(0, 24); break;
    case "tRep": T.rep = !T.rep; break;
    case "hall": S.hall.sum = Math.max(0, S.hall.sum + c.v); if (c.v > 0) fx.beep(S.hall.sum >= S.hall.goal && S.hall.sum - c.v < S.hall.goal ? "win" : "tick"); break;
    case "hallGoal": S.hall.goal = Math.max(10, Math.min(9999, c.v | 0)); break;
    case "hallZero": S.hall.sum = 0; break;
    case "draw": {
      stop(); const k = c.k, id = now + "-" + rnd(1e6);
      S.draw = { k, id, spin: true, val: "", sub: "", max: c.max || (S.draw && S.draw.max) || 30, seen: (S.draw && S.draw.seen) || { num: [], dish: [] } };
      S.screen = "draw"; const D = S.draw;
      const fin = (v, sub, x) => fx.after(2300, () => { if (!S.draw || S.draw.id !== id) return; Object.assign(S.draw, { spin: false, val: v, sub: sub || "" }, x || {}); fx.beep("win"); fx.change(); });
      if (k === "team") { const i = rnd(S.teams.length); fin(S.teams[i].n, "الدور عليكم", { col: S.teams[i].c, team: i }); }
      else if (k === "num") { let f = Array.from({ length: D.max }, (_, i) => i + 1).filter((x) => !D.seen.num.includes(x)); if (!f.length) { D.seen.num = []; f = Array.from({ length: D.max }, (_, i) => i + 1); } const v = f[rnd(f.length)]; D.seen.num.push(v); fin(String(v), "صاحب الرقم يتفضّل"); }
      else if (k === "game") { const g = nextId(S, "field"); fin(DATA.field[g].t, "", { ty: "field", g }); }
      else if (k === "dish") fx.dishes().then((l) => { let f = l.map((x, i) => [x, i]).filter(([, i]) => !D.seen.dish.includes(i)); if (!f.length) { D.seen.dish = []; f = l.map((x, i) => [x, i]); } if (!f.length) return fin("ما فيه أطباق", ""); const [v, i] = f[rnd(f.length)]; D.seen.dish.push(i); fin(v, "وين صاحب هذا الطبق؟"); }).catch(() => fin("ما قدرنا نجيب الأطباق", "جرّب بعد شوي"));
      fx.beep("open"); break;
    }
    case "drawOpen": if (S.draw && S.draw.ty) openItem(S, S.draw.ty, S.draw.g, "single"); break;
    case "drawTurn": if (S.draw && S.draw.team != null) { S.turn = S.draw.team; S.screen = "board"; } break;
    case "preset": if (PRESETS[c.v]) { S.preset = c.v; S.teams = mkTeams(c.v); S.turn = 0; S.arm = false; S.ev = null; S.item = null; if (S.screen === "item") S.screen = "board"; } break;
    case "name": if (S.teams[c.i] && String(c.v).trim()) S.teams[c.i].n = String(c.v).trim().slice(0, 16); break;
    case "cat": if (CATS[c.v]) { const on = S.cfg.cats; on[c.v] = !on[c.v]; if (!KEYS.some((k) => on[k])) on[c.v] = true; const old = S.board; S.board = mkBoard(S).map((b) => old.find((o) => o.t === b.t && o.lv === b.lv) || b); if (I) I.cell = -1; } break;
    case "cfg": if (["scores", "light", "sound"].includes(c.k)) S.cfg[c.k] = !S.cfg[c.k]; break;
    case "phones": S.phones = !S.phones; S.rnd++; break;
    case "newBoard": S.board = mkBoard(S); S.item = null; S.screen = "board"; S.teams.forEach((t) => { t.x2 = t.ps = 1; }); break;
    case "zero": S.teams.forEach((t) => { t.p = 0; }); S.ev = null; break;
    case "result": stop(); S.screen = "result"; fx.beep("win"); break;
    case "reset": { const { cfg, preset, phones } = S, names = S.teams.map((t) => t.n); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, fresh(), { cfg, preset, phones, teams: mkTeams(preset) }); S.teams.forEach((t, i) => { t.n = names[i]; }); S.board = mkBoard(S); break; }
  }
}

