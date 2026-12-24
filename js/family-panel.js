// لوحة التحكم: نفس الكود على جوال المشرف وداخل شاشة اللاب توب (احتياط بدون نت)
import { CATS, MODE, HOW, DATA, VOTE, EYE, HELP, PRESETS, LV } from "./family-data.js";
import { ic } from "./family-icons.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAMES = { home: "الترحيب", board: "اللوحة", item: "لعبة", draw: "السحب", timer: "المؤقت", hall: "عدّاد الصالة", result: "النتيجة", dark: "شاشة سادة", quiet: "شاشة الهدوء" };
const VT = { n: "لو كنت مكانه", ic: "users", c: "#29378F" };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s); };
const name = (t, d) => (t === "eye" ? EYE[d.g].t : d.t || d.q || (d.words ? d.words.join(" · ") : d.ans));

export function mountPanel(root, send) {
  let S = null, tab = "board", at = 0, open = "", sure = "", help = false;
  const b = (cmd, html, cls, st) => `<button type="button" class="b ${cls || ""}" ${st ? `style="${st}"` : ""} data-c='${esc(JSON.stringify(cmd))}'>${html}</button>`;
  const left = () => { const T = S.timer; return T.run ? T.left - (Date.now() - at) / 1000 : T.left; };
  const tm = (cmd, i, x, on) => b({ ...cmd, i }, esc(S.teams[i].n) + (x || ""), "team " + (on ? "on" : ""), `--c:${S.teams[i].c}`);
  const teams = (f) => `<div class="teams">${S.teams.map((_, i) => f(i)).join("")}</div>`;
  function timerRow(p) {
    const T = S.timer;
    return `<div class="tm ${T.run ? "run" : ""} ${T.done ? "done" : ""}"><div class="tv" data-tv>${mmss(left())}</div>${b({ a: T.run ? "tStop" : "tStart" }, `${ic(T.run ? "player-pause" : "player-play")} ${T.run ? "وقّف" : "ابدأ الوقت"}`, "go")}${b({ a: "tAdd", s: 10 }, "+10", "sq")}</div>
      <div class="row">${p.map((s) => b({ a: "tSet", s }, s >= 60 ? `${s / 60} د` : `${s} ث`, `sm ${T.total === s ? "on" : ""}`)).join("")}</div>`;
  }
  const spirit = () => `<div class="lab">روح الفريق (+50)، قل السبب بصوت عالي</div>${teams((i) => tm({ a: "add", v: 50, note: "روح الفريق" }, i, ""))}`;

  function itemView() {
    const I = S.item, d = I.t === "vote" ? VOTE[I.id] : DATA[I.t][I.id], T = CATS[I.t] || VT, m = MODE[I.t] || "vote", end = I.st === "done", A = S.teams[I.ans];
    const ans = I.t === "num" ? `${d.r} ${d.u}` : I.gen ? I.gen.ans : d.ans || (d.o && d.r ? (d.o.length > 2 ? `${"أبج"[d.r - 1]}) ` : "") + d.o[d.r - 1] : "");
    let h = `<div class="card" style="--c:${T.c}"><div class="kick">${ic(T.ic)} ${T.n}${I.lv ? " · " + LV[I.lv] : ""}${I.pts ? ` · <b>${I.pts}</b>` : ""}${I.dbl ? " · دبل" : ""}</div>
      ${I.t === "clue" ? `<p>${d.c.map((x, i) => (i < I.step ? `<b>${i + 1}. ${x}</b>` : `<span style="opacity:.5">${i + 1}. ${x}</span>`)).join("<br>")}</p>` : `<p><b>${esc(name(I.t, d))}</b></p>`}
      ${ans ? `<div class="ans"><small>الجواب (لك بس)</small>${esc(ans)}${d.w ? `<span>${esc(d.w)}</span>` : ""}</div>` : ""}
      ${d.host ? `<div class="ans"><small>لك بس</small>${esc(d.host)}</div>` : ""}${d.src && !d.goal ? `<div class="src">المصدر: ${esc(d.src)}</div>` : ""}</div>`;
    // الخطوة الرئيسية
    if (I.gen && I.st === "ask") h += b({ a: "show" }, `${ic("eye")} ${DATA.eye[I.id].g === "stroop" ? "اعرضها وابدأ الوقت" : "ابدأ العرض"}`, "main full");
    if (I.t === "clue" && !end && I.step < d.c.length) h += b({ a: "step" }, "الدليل اللي بعده (تنقص النقاط)", "main full");
    if (m === "ans" && !end && !(I.gen && ["ask", "show"].includes(I.st))) {
      if (A) h += `<div class="who" style="--c:${A.c}"><span>${esc(A.n)}</span><small>${I.st === "steal" ? "يسرقون الحين" : "الجواب عندهم"}</small></div><div class="yn">${b({ a: "right" }, `${ic("check")} صح`, "yes")}${b({ a: "wrong" }, `${ic("x")} غلط`, "no")}</div>`;
      else h += `<div class="lab">مين رفع يده أول؟</div>${teams((i) => (I.out.includes(i) ? "" : tm({ a: "ans" }, i)))}`;
      h += timerRow([10, 20, 30, 45, 60]);
      h += `<div class="row">${I.t === "link" ? b({ a: "opts" }, I.opts ? "أخفِ الخيارات" : "أظهر الخيارات", "ghost") : ""}${b({ a: "reveal" }, "اكشف الجواب بس", "ghost")}${I.st === "ask" && A && I.ans === S.turn && S.teams[S.turn].ps && S.teams.length === 2 ? b({ a: "pass" }, "مرّرها للخصم", "ghost") : ""}</div>`;
      if (S.phones && d.o) h += b({ a: "phWin" }, `الفوز لأعلى فريق بالجوالات (${(S.ph && S.ph.n) || 0} جاوبوا)`, "main full");
    }
    if (m === "judge" && !end) h += `<div class="who" style="--c:${A.c}"><span>${esc(A.n)}</span><small>أنت الحكم</small></div><div class="yn">${b({ a: "right" }, `${ic("check")} تطابقوا`, "yes")}${b({ a: "wrong" }, `${ic("x")} لا`, "no")}</div>`;
    if (m === "win" && !end) h += `${timerRow([20, 30, 45, 60, 90])}<div class="lab">مين فاز؟ (+${I.pts})</div>${teams((i) => tm({ a: "right" }, i))}`;
    if (m === "num" && !end) h += `<div class="lab">اكتب رقم كل فريق</div><div class="gs1">${S.teams.map((t, i) => `<label style="--c:${t.c}">${esc(t.n)}<input data-g="${i}" type="number" inputmode="numeric" value="${I.guess[i] ?? ""}"></label>`).join("")}</div>${timerRow([15, 25, 40])}${b({ a: "reveal" }, `${ic("target")} اكشف الرقم`, "main full")}`;
    if (m === "vote") h += `<div class="host"><div><b>كيف:</b> كل واحد يرفع يده لخياره. ما فيه نقاط ولا جواب غلط.</div><div><b>اسألهم:</b> ${esc(d.ask)}</div></div>`;
    if (end) h += `${b({ a: "back" }, I.from === "board" ? `${ic("grid-dots")} كمّل للوحة` : "أنهِ اللعبة", "main full")}`;
    // كيف تُلعب
    const how = I.t === "field" ? d.how : I.t === "eye" ? EYE[DATA.eye[I.id].g].how + (DATA.eye[I.id].g === "stroop" && I.lv === 3 ? " الكلمة اللي حولها إطار: يقرون الكلمة نفسها!" : "") : HOW[I.t];
    if (how) h += `<div class="host"><div><b>كيف:</b> ${esc(how)}</div>${d.win ? `<div><b>الفوز:</b> ${esc(d.win)}</div>` : ""}${d.tool ? `<div><b>الأدوات:</b> ${esc(d.tool)}</div>` : ""}${d.risk ? `<div class="warn"><b>انتبه:</b> ${esc(d.risk)}</div>` : ""}${d.goal ? `<div><b>الهدف:</b> ${esc(d.goal)}</div>` : ""}</div>`;
    return h + spirit() + `<div class="row">${b({ a: "swap" }, `${ic("arrows-shuffle")} غيّرها`, "ghost")}${b({ a: "tips" }, S.cfg.tips ? "أخفِ الطريقة من الشاشة" : "اعرض الطريقة للناس", "ghost")}</div>${end ? "" : b({ a: "back" }, I.from === "board" ? "ارجع للوحة بدون نقاط" : "أنهِ اللعبة", "ghost full")}`;
  }

  const V = {
    board() {
      const L = S.board.filter((x) => !x.open).length, me = S.teams[S.turn];
      return `<div class="lab">الدور على</div>${teams((i) => tm({ a: "turn" }, i, "", S.turn === i))}
        ${me.x2 ? b({ a: "arm" }, S.arm ? "دبل شغّال على السؤال الجاي ✕" : `${esc(me.n)} يستخدم الدبل (مرة وحدة)`, S.arm ? "live full" : "ghost full") : ""}
        <div class="lab">وش اختاروا؟</div><div class="lvs">${Object.keys(CATS).filter((k) => S.board.some((x) => x.t === k)).map((k) => `<div class="lv1" style="--c:${CATS[k].c}"><span>${ic(CATS[k].ic)}${CATS[k].n}</span>${[1, 2, 3].map((lv) => { const n = S.board.findIndex((x) => x.t === k && x.lv === lv); return S.board[n].open ? `<i class="off">${ic("check")}</i>` : b({ a: "pick", n }, lv * 100); }).join("")}</div>`).join("")}</div>
        <div class="row">${L ? b({ a: "pickAny" }, `${ic("dice-5")} اختر لهم`, "main") : b({ a: "result" }, `${ic("trophy")} النتيجة`, "main")}${sure === "nb" ? b({ a: "newBoard" }, "أكيد؟ أسئلة جديدة", "red") : `<button class="b ghost" data-s="nb">${ic("refresh")} لوحة جديدة</button>`}</div>${spirit()}`;
    },
    games() {
      const sec = (k, T, L) => `<div class="acc" style="--c:${T.c}"><div class="ah">${ic(T.ic)}<b>${T.n}</b><button class="b sm ghost" data-o="${k}">${open === k ? "أغلق" : "القائمة"}</button></div>
        ${k === "vote" ? `<div class="row" style="margin-top:8px">${b({ a: "open", t: k }, "عشوائي", "fill")}</div>` : `<div class="row" style="margin-top:8px">${[1, 2, 3].map((lv) => b({ a: "open", t: k, lv }, LV[lv], "")).join("")}</div>`}
        ${open === k ? `<div class="al">${L.map((d, i) => b({ a: "open", t: k, id: i }, `${esc(name(k, d))}${d.lv ? ` · ${LV[d.lv]}` : ""}${S.used[k].includes(i) ? `<em>${ic("check")}</em>` : ""}`, "li")).join("")}</div>` : ""}</div>`;
      return `<p class="tip">افتح أي لعبة لحالها بدون اللوحة، واختر مستواها.</p>${Object.keys(CATS).map((k) => sec(k, CATS[k], DATA[k])).join("")}${sec("vote", VT, VOTE)}`;
    },
    draw() {
      const D = S.draw, m = (D && D.max) || 30;
      return `<div class="big2">${b({ a: "draw", k: "team" }, `${ic("users")}<b>فريق</b>`, "bx")}${b({ a: "draw", k: "game" }, `${ic("target")}<b>تحدي ميداني</b>`, "bx")}${b({ a: "draw", k: "dish" }, `${ic("bowl")}<b>طبق من السفرة</b>`, "bx")}${b({ a: "draw", k: "num", max: m }, `${ic("dice-5")}<b>رقم 1–${m}</b>`, "bx")}</div>
        <div class="lab">أعلى رقم في السحب</div><div class="row">${[10, 20, 30, 40, 50, 60, 80].map((x) => b({ a: "draw", k: "num", max: x }, x, `sm ${m === x ? "on" : ""}`)).join("")}</div>
        ${D && !D.spin && D.val ? `<div class="card"><div class="kick">طلع</div><h2>${esc(D.val)}</h2></div>${D.ty ? b({ a: "drawOpen" }, "افتح التحدي", "main full") : ""}${D.team != null ? b({ a: "drawTurn" }, "أعطه الدور وارجع للوحة", "main full") : ""}` : ""}`;
    },
    time() {
      return `<div class="lab">المؤقت الكبير</div>${timerRow([30, 60, 120, 180, 300, 600])}
        <div class="row">${b({ a: "go", to: "timer" }, "اعرضه على الشاشة", S.screen === "timer" ? "on" : "main")}${b({ a: "tRep" }, `يعيد نفسه: ${S.timer.rep ? "نعم" : "لا"}`, S.timer.rep ? "on" : "ghost")}</div>
        <div class="row">${["الوقت", "بدّلوا الألعاب بعد", "يبدأ بعد", "باقي على الختام"].map((v) => b({ a: "tLabel", v }, v, `sm ${S.timer.label === v ? "on" : ""}`)).join("")}</div>
        <hr><div class="lab">عدّاد الصالة المشترك: ${S.hall.sum} من ${S.hall.goal}</div>
        <div class="row">${[1, 2, 3, 5, 10, 20].map((v) => b({ a: "hall", v }, "+" + v, "sm")).join("")}${b({ a: "hall", v: -1 }, "−1", "sm ghost")}</div>
        <div class="row">${b({ a: "go", to: "hall" }, "اعرضه على الشاشة", S.screen === "hall" ? "on" : "main")}</div>
        <div class="lab">الهدف</div><div class="row">${[100, 200, 300, 500, 1000].map((v) => b({ a: "hallGoal", v }, v, `sm ${S.hall.goal === v ? "on" : ""}`)).join("")}</div>`;
    },
    pts() {
      return `${S.teams.map((t, i) => `<div class="pt" style="--c:${t.c}"><b>${esc(t.n)}</b>${b({ a: "add", i, v: -50 }, "−50", "sq")}<span>${t.p}</span>${b({ a: "add", i, v: 50 }, "+50", "sq")}${b({ a: "add", i, v: 100 }, "+100", "sq")}</div>`).join("")}${spirit()}
        <div class="row">${b({ a: "addAll", v: 50 }, "+50 للكل", "ghost")}${b({ a: "result" }, `${ic("trophy")} أعلن النتيجة`, "main")}</div>
        <div class="row">${sure === "z" ? b({ a: "zero" }, "أكيد؟ صفّر النقاط", "red") : `<button class="b ghost" data-s="z">صفّر النقاط</button>`}${b({ a: "cfg", k: "scores" }, S.cfg.scores ? "أخفِ النقاط من الشاشة" : "أظهر النقاط", "ghost")}</div>`;
    },
    set() {
      return `<div class="lab">الفرق (التغيير يصفّر النقاط)</div>${Object.entries(PRESETS).map(([k, p]) => b({ a: "preset", v: k }, p.n, `full ${S.preset === k ? "on" : "ghost"}`)).join("")}
        <div class="lab">أسماء الفرق</div>${S.teams.map((t, i) => `<label class="nm" style="--c:${t.c}"><input data-n="${i}" maxlength="16" value="${esc(t.n)}" aria-label="اسم الفريق ${i + 1}"></label>`).join("")}
        <div class="lab">فئات اللوحة. الأقل أسرع: ثلاث فئات = 9 أسئلة</div><div class="row">${Object.entries(CATS).map(([k, t]) => b({ a: "cat", v: k }, `${S.cfg.cats[k] ? ic("check") : ic("x")} ${t.n}`, `sm ${S.cfg.cats[k] ? "on" : ""}`)).join("")}</div>
        <div class="lab">جوالات الأسر (اختياري، والأصل بدونها)</div>${b({ a: "phones" }, `${ic("device-mobile")} ${S.phones ? "شغّالة: باركود اللعب على شاشة الترحيب" : "مقفلة"}`, `full ${S.phones ? "on" : "ghost"}`)}
        <div class="lab">الشاشة</div><div class="row">${b({ a: "cfg", k: "light" }, `${ic(S.cfg.light ? "sun" : "moon")} ${S.cfg.light ? "فاتحة" : "داكنة"}`, "ghost")}${b({ a: "cfg", k: "sound" }, `${ic(S.cfg.sound ? "volume" : "volume-off")} الصوت ${S.cfg.sound ? "شغّال" : "مقفل"}`, "ghost")}</div>
        <div class="row">${b({ a: "go", to: "home" }, "شاشة الترحيب", "ghost")}${b({ a: "go", to: "dark" }, "شاشة سادة", "ghost")}</div>
        <div class="lab">بداية جديدة</div>${sure === "r" ? b({ a: "reset" }, "أكيد؟ ابدأ كل شي من جديد", "red full") : `<button class="b ghost full" data-s="r">ابدأ من جديد (لوحة ونقاط)</button>`}`;
    },
  };
  const helpView = () => `<button class="b dark full" data-h="0">ارجع للتحكم</button>${b({ a: "go", to: "quiet" }, "شاشة الهدوء الحين (5 ثواني)", "live full")}${HELP.map(([t, x, c]) => `<div class="hp"><b>${esc(t)}</b><p>${esc(x)}</p>${c ? b(c, "شغّلها", "sm") : ""}</div>`).join("")}`;
  const TABS = [["board", "grid-dots", "اللعب"], ["games", "target", "لعبة لحالها"], ["draw", "dice-5", "سحب"], ["time", "hourglass", "الوقت"], ["pts", "award", "النقاط"], ["set", "settings", "ضبط"]];

  function render() {
    if (!S) return;
    const f = document.activeElement; if (f && f.matches && f.matches("input") && root.contains(f)) return;
    const keep = root.querySelector(".pbody"), sc = keep ? keep.scrollTop : 0, inItem = S.screen === "item" && S.item && tab === "board", key = help + tab + (inItem ? S.item.n : "");
    const top = S.screen === "quiet" ? b({ a: "unquiet" }, "ارجع لمكاننا", "main full") : "";
    root.innerHTML = `<div class="ptop"><div><small>على الشاشة الحين</small><b>${S.screen === "item" && S.item ? (CATS[S.item.t] || VT).n : NAMES[S.screen]}</b></div><span><button type="button" class="b" data-h="1">نجدة</button>${b({ a: "undo" }, `${ic("arrow-back-up")} تراجع`)}</span></div>
      <div class="pbody">${top}${help ? helpView() : `${S.screen === "item" && S.item && tab !== "board" ? `<button class="b live full" data-t="board">فيه لعبة شغّالة: ارجع لها</button>` : ""}${!inItem && tab === "board" && !["board", "quiet"].includes(S.screen) ? b({ a: "go", to: "board" }, `${ic("grid-dots")} اعرض اللوحة على الشاشة`, "main full") : ""}${inItem ? itemView() : V[tab]()}`}</div>
      <div class="ptabs">${TABS.map(([k, i, n]) => `<button type="button" data-t="${k}" aria-pressed="${tab === k}">${ic(i)}<span>${n}</span></button>`).join("")}</div>`;
    const nb = root.querySelector(".pbody"); if (nb && render.k === key) nb.scrollTop = sc; render.k = key;
  }
  root.addEventListener("click", (e) => {
    const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.t) { tab = x.dataset.t; sure = ""; help = false; render(); return; }
    if (x.dataset.h) { help = x.dataset.h === "1"; render(); return; }
    if (x.dataset.o) { open = open === x.dataset.o ? "" : x.dataset.o; render(); return; }
    if (x.dataset.s) { sure = x.dataset.s; render(); setTimeout(() => { if (sure) { sure = ""; render(); } }, 4000); return; }
    if (x.dataset.c) {
      const c = JSON.parse(x.dataset.c), n = Date.now(); if (click.c === x.dataset.c && n - click.t < 350) return; click.c = x.dataset.c; click.t = n; // لمسة مزدوجة بالغلط
      const f = document.activeElement; if (f && f.matches && f.matches("input")) f.blur();
      sure = ""; x.classList.add("hit"); if (navigator.vibrate) navigator.vibrate(12); if (["pick", "pickAny", "open", "drawOpen", "drawTurn"].includes(c.a)) { tab = "board"; help = false; } send(c);
    }
  });
  const click = { c: "", t: 0 };
  root.addEventListener("change", (e) => { const d = e.target.dataset; if (d.n != null) { const v = e.target.value; e.target.blur(); send({ a: "name", i: +d.n, v }); } else if (d.g != null) send({ a: "guess", i: +d.g, v: e.target.value }); });
  root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
  setInterval(() => { const t = root.querySelector("[data-tv]"); if (t && S && S.timer.run) t.textContent = mmss(left()); }, 200);
  return { set(state) { S = state; at = Date.now(); render(); } };
}
