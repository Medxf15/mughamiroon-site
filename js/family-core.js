// منطق لوحة «أسرة الهجرة»: الحالة والأوامر. الشاشة هي المرجع، والجوال يرسل أوامر فقط.
import { TYPES, DATA, PRESETS, COLORS } from "./family-data.js";
import { OBJ } from "./family-icons.js";

const rnd = (n) => Math.floor(Math.random() * n);
export const shuffle = (x) => { const b = x.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const KEYS = Object.keys(TYPES);
const PAL = ["#E6297A", "#0A64E6", "#1FAF6B", "#F28A2E", "#7B4DD8", "#0FA3B1", "#D9342B", "#C79A00"];

export const mkTeams = (p) => PRESETS[p].t.map(([n, c]) => ({ n, c, p: 0 }));
export const freshTimer = () => ({ total: 30, left: 30, run: false, end: 0, label: "الوقت", rep: false, done: false });

function mkBoard(S) {
  const on = KEYS.filter((k) => S.cfg.types[k]);
  const list = on.length ? on : ["ask"];
  const w = { know: 6, ask: 6, move: 5, eye: 4, gift: 3 };
  const sum = list.reduce((s, k) => s + w[k], 0), n = S.cfg.tiles;
  let bag = [];
  list.forEach((k) => { for (let i = 0; i < Math.max(1, Math.round((n * w[k]) / sum)); i++) bag.push(k); });
  while (bag.length < n) bag.push(list[rnd(list.length)]);
  bag = shuffle(bag).slice(0, n);
  return bag.map((t, i) => ({ n: i + 1, t, open: false }));
}

export function fresh() {
  const S = {
    screen: "home", preset: "kids", teams: mkTeams("kids"), turn: 0,
    cfg: { tiles: 24, types: { know: true, ask: true, move: true, eye: true, gift: true }, scores: true, light: false, sound: true },
    board: [], item: null, used: { know: [], ask: [], move: [], eye: [], gift: [] },
    timer: freshTimer(), hall: { sum: 0, goal: 500 }, draw: null, dbl: false, back: "home", msg: "",
  };
  S.board = mkBoard(S);
  return S;
}

function nextId(S, type) {
  const all = DATA[type].map((_, i) => i);
  let free = all.filter((i) => !S.used[type].includes(i));
  if (!free.length) { S.used[type] = []; free = all; }
  return type === "eye" ? free[rnd(Math.min(4, free.length))] : free[rnd(free.length)]; // عين الصقر تتدرّج من السهل للصعب
}

function gen(it) {
  if (it.g === "gone") {
    const n = [0, 6, 9, 12][it.lv], ids = shuffle(OBJ.map((_, i) => i)).slice(0, n);
    const cols = ids.map((_, i) => PAL[i % PAL.length]), miss = rnd(n);
    return { ids, cols, miss, order: shuffle(ids.map((_, i) => i)).filter((i) => i !== miss), show: [0, 7, 9, 11][it.lv], ans: OBJ[ids[miss]].n };
  }
  if (it.g === "count") {
    const n = [0, 5, 10, 17][it.lv] + rnd([0, 5, 7, 9][it.lv]);
    const cells = shuffle(Array.from({ length: 40 }, (_, i) => i)).slice(0, n);
    return { n, cells: cells.map((c) => [c, rnd(3), rnd(40) - 20, rnd(40) - 20]), show: [0, 3, 3, 3][it.lv], ans: String(n) };
  }
  if (it.g === "seq") {
    const n = [0, 4, 6, 8][it.lv], s = [];
    while (s.length < n) { const c = rnd(COLORS.length); if (s[s.length - 1] !== c) s.push(c); }
    return { s, show: n * 1.1 + 0.4, ans: s.map((i) => COLORS[i][0]).join(" ← ") };
  }
  const n = [0, 15, 28, 40][it.lv];
  // سهل: شكلين مختلفين · متوسط: متقاربين · صعب: متقاربين أو نفس الشكل معكوس (null)
  const [a, b] = [null, [[0, 1], [10, 9], [4, 7], [8, 9]], [[0, 2], [17, 3], [11, null], [8, null]], [[2, 0], [3, 17], [11, null], [12, null], [8, null]]][it.lv][rnd(it.lv === 3 ? 5 : 4)];
  const at = rnd(n);
  return { n, a, b: b == null ? a : b, flip: b == null, at, col: PAL[rnd(4)], show: 0, ans: `رقم ${at + 1}` };
}

export function openItem(S, type, id, src, tile) {
  if (id == null) id = nextId(S, type);
  const d = DATA[type][id];
  if (!d) return;
  if (!S.used[type].includes(id)) S.used[type].push(id);
  S.item = { type, id, src, tile: tile || 0, stage: "ready", pts: (d.p || 0) * (S.dbl && type !== "gift" ? 2 : 1), dbl: S.dbl && type !== "gift", won: [], gen: type === "eye" ? gen(d) : null, dish: "" };
  if (type !== "gift") S.dbl = false;
  if (type === "gift" && d.fx === "double") S.dbl = true;
  S.timer = { ...freshTimer(), total: d.s || 30, left: d.s || 30 };
  S.screen = "item";
}

const hist = [];
const NOUNDO = new Set(["undo", "tick", "sound"]);
// fx: { beep(kind), dishes(): Promise<string[]>, after(ms, fn), change() }
export function reduce(S, c, fx) {
  if (c.a === "undo") { const p = hist.pop(); if (p) { const o = JSON.parse(p); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, o); if (S.timer.run) S.timer.run = false; if (S.draw) S.draw.spin = false; } return; }
  if (!NOUNDO.has(c.a)) { hist.push(JSON.stringify(S)); if (hist.length > 40) hist.shift(); }
  const T = S.timer, now = Date.now();
  const stop = () => { if (T.run) { T.left = Math.max(0, (T.end - now) / 1000); T.run = false; } };
  const start = () => { if (T.left <= 0) T.left = T.total; T.end = now + T.left * 1000; T.run = true; T.done = false; };
  switch (c.a) {
    case "go": stop(); if (["home", "board", "timer", "hall", "result", "draw", "dark"].includes(c.to)) { S.screen = c.to; if (c.to === "timer" && T.done) { T.left = T.total; T.done = false; } } break;
    case "pick": { const b = S.board.find((x) => x.n === c.n); if (!b || b.open) break; b.open = true; openItem(S, b.t, null, "board", b.n); fx.beep("flip"); break; }
    case "pickAny": { const f = S.board.filter((x) => !x.open); if (f.length) { const b = f[rnd(f.length)]; b.open = true; openItem(S, b.t, null, "board", b.n); fx.beep("flip"); } break; }
    case "open": { const k = c.t && TYPES[c.t] ? c.t : KEYS[rnd(4)]; stop(); openItem(S, k, Number.isInteger(c.id) ? c.id : null, "single", 0); fx.beep("flip"); break; }
    case "swap": if (S.item) { stop(); const i = S.item, d = i.dbl; if (d) S.dbl = true; openItem(S, i.type, null, i.src, i.tile); } break;
    case "back": stop(); if (S.item && S.item.src === "board") { S.screen = "board"; S.turn = (S.turn + 1) % S.teams.length; } else S.screen = "home"; S.item = null; break;
    case "nextTurn": S.turn = (S.turn + 1) % S.teams.length; break;
    case "turn": if (S.teams[c.i]) S.turn = c.i; break;
    case "show": { // ألعاب الشاشة: اعرض ثم أخفِ
      const i = S.item; if (!i || !i.gen) break;
      i.stage = "show"; i.run = (i.run || 0) + 1; const id = i.run;
      if (i.gen.show) fx.after(i.gen.show * 1000, () => { if (S.item === i && i.stage === "show" && i.run === id) { i.stage = "hide"; fx.beep("flip"); fx.change(); } });
      break;
    }
    case "reveal": if (S.item) { S.item.stage = "reveal"; stop(); fx.beep("good"); } break;
    case "pts": if (S.item) S.item.pts = Math.max(0, Math.min(20, c.v)); break;
    case "win": { const t = S.teams[c.i]; if (!t) break; const v = c.v != null ? c.v : S.item ? S.item.pts : 1; t.p = Math.max(0, t.p + v); if (S.item && v > 0) { S.item.won.push(c.i); stop(); } fx.beep(v > 0 ? "good" : "tick"); break; }
    case "kind": { const t = S.teams[c.i], me = S.teams[S.turn]; if (!t || !S.item || c.i === S.turn) break; t.p += S.item.pts; me.p += 1; S.item.won.push(c.i); fx.beep("good"); break; }
    case "winAll": S.teams.forEach((t) => { t.p += c.v || (S.item ? S.item.pts : 1); }); if (S.item) S.item.won = S.teams.map((_, i) => i); fx.beep("good"); break;
    case "tStart": start(); break;
    case "tStop": stop(); break;
    case "tSet": T.run = false; T.done = false; T.total = T.left = Math.max(3, Math.min(3600, c.s)); break;
    case "tAdd": { const l = T.run ? (T.end - now) / 1000 : T.left; const v = Math.max(1, l + c.s); T.left = v; if (T.run) T.end = now + v * 1000; T.total = Math.max(T.total, Math.ceil(v)); T.done = false; break; }
    case "tLabel": T.label = String(c.v || "الوقت").slice(0, 24); break;
    case "tRep": T.rep = !T.rep; break;
    case "hall": S.hall.sum = Math.max(0, S.hall.sum + c.v); if (c.v > 0) fx.beep(S.hall.sum >= S.hall.goal && S.hall.sum - c.v < S.hall.goal ? "end" : "tick"); break;
    case "hallGoal": S.hall.goal = Math.max(10, Math.min(9999, c.v | 0)); break;
    case "hallZero": S.hall.sum = 0; break;
    case "draw": {
      stop(); const k = c.k, id = now + "-" + rnd(1e6);
      S.draw = { k, id, spin: true, val: "", sub: "", max: c.max || (S.draw && S.draw.max) || 30, seen: (S.draw && S.draw.seen) || { num: [], dish: [] } };
      S.screen = "draw"; const D = S.draw;
      const fin = (v, sub, extra) => fx.after(2300, () => { if (S.draw !== D && !(S.draw && S.draw.id === id)) return; Object.assign(S.draw, { spin: false, val: v, sub: sub || "" }, extra || {}); fx.beep("end"); fx.change(); });
      if (k === "team") { const i = rnd(S.teams.length); fin(S.teams[i].n, "الدور عليكم", { col: S.teams[i].c, team: i }); }
      else if (k === "num") { let f = Array.from({ length: D.max }, (_, i) => i + 1).filter((x) => !D.seen.num.includes(x)); if (!f.length) { D.seen.num = []; f = Array.from({ length: D.max }, (_, i) => i + 1); } const v = f[rnd(f.length)]; D.seen.num.push(v); fin(String(v), "صاحب الرقم يتفضّل"); }
      else if (k === "game") { const t = ["know", "ask", "move", "eye"].filter((x) => S.cfg.types[x]); const ty = t.length ? t[rnd(t.length)] : "move"; const g = nextId(S, ty); fin(DATA[ty][g].t || TYPES[ty].n, TYPES[ty].n, { col: TYPES[ty].c, ty, g }); }
      else if (k === "dish") { D.k = "dish"; fx.dishes().then((l) => { let f = l.map((x, i) => [x, i]).filter(([, i]) => !D.seen.dish.includes(i)); if (!f.length) { D.seen.dish = []; f = l.map((x, i) => [x, i]); } if (!f.length) return fin("ما فيه أطباق", "تأكد من الإنترنت"); const [v, i] = f[rnd(f.length)]; D.seen.dish.push(i); fin(v, "وين صاحب هذا الطبق؟"); }).catch(() => fin("ما قدرنا نجيب الأطباق", "تأكد من الإنترنت")); }
      fx.beep("flip"); break;
    }
    case "drawOpen": if (S.draw && S.draw.ty) openItem(S, S.draw.ty, S.draw.g, "single", 0); break;
    case "drawTurn": if (S.draw && S.draw.team != null) { S.turn = S.draw.team; S.screen = "board"; } break;
    case "preset": if (PRESETS[c.v]) { S.preset = c.v; S.teams = mkTeams(c.v); S.turn = 0; } break;
    case "name": if (S.teams[c.i] && String(c.v).trim()) S.teams[c.i].n = String(c.v).trim().slice(0, 18); break;
    case "tiles": if ([12, 18, 24].includes(c.v)) { S.cfg.tiles = c.v; S.board = mkBoard(S); } break;
    case "type": if (TYPES[c.v]) { S.cfg.types[c.v] = !S.cfg.types[c.v]; if (!S.board.some((b) => b.open)) S.board = mkBoard(S); else { const on = KEYS.filter((k) => S.cfg.types[k]); if (on.length) S.board.forEach((b) => { if (!b.open && !S.cfg.types[b.t]) b.t = on[rnd(on.length)]; }); } } break;
    case "cfg": if (["scores", "light", "sound"].includes(c.k)) S.cfg[c.k] = !S.cfg[c.k]; break;
    case "newBoard": S.board = mkBoard(S); S.item = null; S.screen = "board"; break;
    case "zero": S.teams.forEach((t) => { t.p = 0; }); break;
    case "reset": { const cfg = S.cfg, pr = S.preset, names = S.teams.map((t) => t.n); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, fresh()); S.cfg = cfg; S.preset = pr; S.teams = mkTeams(pr); S.teams.forEach((t, i) => { t.n = names[i]; }); S.board = mkBoard(S); break; }
  }
}
