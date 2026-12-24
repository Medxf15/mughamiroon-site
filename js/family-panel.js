// لوحة التحكم: نفس الكود على جوال المشرف وداخل شاشة اللاب توب (احتياط بدون نت)
import { TYPES, DATA, PRESETS, LV } from "./family-data.js";
import { ic } from "./family-icons.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAMES = { home: "الترحيب", board: "اللوحة", item: "لعبة", draw: "السحب", timer: "المؤقت", hall: "عدّاد الصالة", result: "النتيجة", dark: "شاشة هادئة" };
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s); };

export function mountPanel(root, send) {
  let S = null, tab = "board", at = 0, open = "", sure = "";
  const b = (cmd, html, cls) => `<button type="button" class="b ${cls || ""}" data-c='${esc(JSON.stringify(cmd))}'>${html}</button>`;
  const left = () => { const T = S.timer; return T.run ? T.left - (Date.now() - at) / 1000 : T.left; };

  function timerRow(presets) {
    const T = S.timer;
    return `<div class="tm ${T.run ? "run" : ""} ${T.done ? "done" : ""}"><div class="tv" data-tv>${mmss(left())}</div>
      ${b({ a: T.run ? "tStop" : "tStart" }, `${ic(T.run ? "player-pause" : "player-play")} ${T.run ? "وقّف" : "ابدأ"}`, "go")}
      ${b({ a: "tAdd", s: -5 }, "−5", "sq")}${b({ a: "tAdd", s: 5 }, "+5", "sq")}</div>
      <div class="row">${presets.map((s) => b({ a: "tSet", s }, s >= 60 ? `${s / 60} د` : `${s} ث`, `sm ${T.total === s ? "on" : ""}`)).join("")}</div>`;
  }
  const ptsRow = () => `<div class="lab">نقاط هذي اللعبة</div><div class="row">${[1, 2, 3, 4, 5].map((v) => b({ a: "pts", v }, v, `sm ${S.item.pts === v ? "on" : ""}`)).join("")}</div>`;
  const winRow = () => `<div class="lab">مين فاز؟ (يضيف ${S.item.pts})</div><div class="teams">${S.teams.map((t, i) => b({ a: "win", i }, `${esc(t.n)}${S.item.won.includes(i) ? " " + ic("check") : ""}`, "team") .replace('class="b team"', `class="b team" style="--c:${t.c}"`)).join("")}</div>${b({ a: "winAll" }, "نقاط للكل", "ghost full")}`;

  function itemView() {
    const I = S.item, d = DATA[I.type][I.id], T = TYPES[I.type];
    let ans = "";
    if (d.o) ans = `${d.r}. ${d.o[d.r - 1]}`; else if (d.ans) ans = d.ans; else if (I.gen) ans = I.gen.ans;
    let act = "";
    if (I.gen) act = I.stage === "ready" ? b({ a: "show" }, `${ic("eye")} اعرضها على الشاشة`, "main full") : `<div class="row">${b({ a: "show" }, `${ic("refresh")} أعد العرض`, "ghost")}${I.stage !== "reveal" ? b({ a: "reveal" }, `${ic("check")} أظهر الجواب`, "main") : ""}</div>`;
    else if (ans) act = I.stage !== "reveal" ? b({ a: "reveal" }, `${ic("check")} أظهر الجواب`, "main full") : "";
    const gift = I.type === "gift";
    return `<div class="card" style="--c:${T.c}"><div class="kick">${ic(T.ic)} ${T.n}${d.lv ? " · " + LV[d.lv] : ""}${d.k ? " · " + d.k : ""}${I.dbl ? " · <b>دبل</b>" : ""}</div>
      ${d.t ? `<h2>${esc(d.t)}</h2>` : ""}<p>${esc(d.q)}</p>
      ${ans ? `<div class="ans"><small>الجواب (لك بس)</small>${esc(ans)}${d.w ? `<span>${esc(d.w)}</span>` : ""}</div>` : ""}
      ${d.host ? `<div class="ans"><small>لك بس</small>${esc(d.host)}</div>` : ""}
      ${d.how ? `<div class="meta">${esc(d.how)}</div>` : ""}
      ${d.win ? `<div class="meta">الفوز: ${esc(d.win)} · الأدوات: ${esc(d.tool)}</div>` : ""}</div>
      ${act}
      ${gift || (I.gen && I.stage !== "hide") ? "" : timerRow([10, 20, 30, 45, 60])}
      ${gift && d.fx === "double" ? "" : gift && d.fx === "all" ? b({ a: "winAll" }, `أضف ${I.pts} لكل الفرق`, "main full") : gift && d.fx === "kind" ? `<div class="lab">مين الفريق اللي اختاروه؟ (+${I.pts} له، و+1 لفريق ${esc(S.teams[S.turn].n)})</div><div class="teams">${S.teams.map((t, i) => (i === S.turn ? "" : b({ a: "kind", i }, `${esc(t.n)}${I.won.includes(i) ? " " + ic("check") : ""}`, "team").replace('class="b team"', `class="b team" style="--c:${t.c}"`))).join("")}</div>` : gift && d.fx === "dish" ? b({ a: "draw", k: "dish" }, "اسحب الطبق", "main full") + winRow() : ptsRow() + winRow()}
      <div class="row end">${b({ a: "swap" }, `${ic("arrows-shuffle")} غيّرها`, "ghost")}${I.src === "single" ? b({ a: "open", t: I.type }, "التالي من نفس النوع", "ghost") : ""}</div>
      ${b({ a: "back" }, `${ic("grid-dots")} ${I.src === "board" ? "ارجع للوحة" : "أنهِ اللعبة"}`, "dark full")}`;
  }

  const V = {
    board() {
      const L = S.board.filter((x) => !x.open).length;
      return `<div class="lab">الدور على</div><div class="teams">${S.teams.map((t, i) => b({ a: "turn", i }, esc(t.n), "team " + (S.turn === i ? "on" : "")).replace('class="b team', `style="--c:${t.c}" class="b team`)).join("")}</div>
        <div class="lab">اختاروا رقم (باقي ${L})</div>
        <div class="tiles">${S.board.map((x) => (x.open ? `<span class="tl off">${x.n}</span>` : b({ a: "pick", n: x.n }, x.n, "tl"))).join("")}</div>
        <div class="row">${L ? b({ a: "pickAny" }, `${ic("dice-5")} رقم عشوائي`, "main") : ""}${sure === "nb" ? b({ a: "newBoard" }, "أكيد؟ لوحة جديدة", "red") : `<button class="b ghost" data-s="nb">${ic("refresh")} لوحة جديدة</button>`}</div>`;
    },
    games() {
      return `<p class="tip">افتح أي لعبة لحالها بدون اللوحة. «عشوائي» يختار لك، أو افتح القائمة واختر بالاسم.</p>
        ${b({ a: "open" }, `${ic("arrows-shuffle")} اختر لي أي شي`, "main full")}
        ${Object.entries(TYPES).filter(([k]) => k !== "gift").map(([k, t]) => `<div class="acc" style="--c:${t.c}"><div class="ah">${ic(t.ic)}<b>${t.n}</b>${b({ a: "open", t: k }, "عشوائي", "sm fill")}<button class="b sm ghost" data-o="${k}">${open === k ? "أغلق" : "القائمة"}</button></div>
          ${open === k ? `<div class="al">${DATA[k].map((d, i) => b({ a: "open", t: k, id: i }, `${esc(d.t ? d.t + (d.lv ? " · " + LV[d.lv] : "") : d.q)}${S.used[k].includes(i) ? `<em>${ic("check")}</em>` : ""}`, "li")).join("")}</div>` : ""}</div>`).join("")}`;
    },
    draw() {
      const D = S.draw, m = (D && D.max) || 30;
      return `<p class="tip">السحب يطلع على الشاشة بتشويق ثانيتين.</p>
        <div class="big2">${b({ a: "draw", k: "team" }, `${ic("users")}<b>فريق</b>`, "bx")}${b({ a: "draw", k: "game" }, `${ic("target")}<b>لعبة أو سؤال</b>`, "bx")}${b({ a: "draw", k: "dish" }, `${ic("bowl")}<b>طبق من السفرة</b>`, "bx")}${b({ a: "draw", k: "num", max: m }, `${ic("dice-5")}<b>رقم 1–${m}</b>`, "bx")}</div>
        <div class="lab">أعلى رقم في السحب</div><div class="row">${[10, 20, 30, 40, 50, 60].map((x) => b({ a: "draw", k: "num", max: x }, x, `sm ${m === x ? "on" : ""}`)).join("")}</div>
        ${D && !D.spin && D.val ? `<div class="card"><div class="kick">طلع</div><h2>${esc(D.val)}</h2></div>${D.ty ? b({ a: "drawOpen" }, "افتح اللعبة", "main full") : ""}${D.team != null ? b({ a: "drawTurn" }, "أعطه الدور وارجع للوحة", "main full") : ""}` : ""}`;
    },
    time() {
      return `<div class="lab">المؤقت الكبير</div>${timerRow([30, 60, 120, 180, 300, 600])}
        <div class="row">${b({ a: "go", to: "timer" }, "اعرضه على الشاشة", S.screen === "timer" ? "on" : "main")}${b({ a: "tRep" }, `يعيد نفسه: ${S.timer.rep ? "نعم" : "لا"}`, S.timer.rep ? "on" : "ghost")}</div>
        <div class="row">${["الوقت", "بدّلوا الألعاب بعد", "يبدأ بعد", "باقي على الختام"].map((v) => b({ a: "tLabel", v }, v, `sm ${S.timer.label === v ? "on" : ""}`)).join("")}</div>
        <hr><div class="lab">عدّاد الصالة المشترك: ${S.hall.sum} من ${S.hall.goal}</div>
        <div class="row">${[1, 2, 3, 5, 10, 20].map((v) => b({ a: "hall", v }, "+" + v, "sm fill")).join("")}${b({ a: "hall", v: -1 }, "−1", "sm ghost")}${b({ a: "hall", v: -10 }, "−10", "sm ghost")}</div>
        <div class="row">${b({ a: "go", to: "hall" }, "اعرضه على الشاشة", S.screen === "hall" ? "on" : "main")}</div>
        <div class="lab">الهدف</div><div class="row">${[100, 200, 300, 500, 1000].map((v) => b({ a: "hallGoal", v }, v, `sm ${S.hall.goal === v ? "on" : ""}`)).join("")}</div>`;
    },
    pts() {
      return `${S.teams.map((t, i) => `<div class="pt" style="--c:${t.c}"><b>${esc(t.n)}</b>${b({ a: "win", i, v: -1 }, "−", "sq")}<span>${t.p}</span>${b({ a: "win", i, v: 1 }, "+1", "sq")}${b({ a: "win", i, v: 2 }, "+2", "sq")}${b({ a: "win", i, v: 5 }, "+5", "sq")}</div>`).join("")}
        <div class="row">${b({ a: "winAll", v: 1 }, "+1 للكل", "ghost")}${b({ a: "go", to: "result" }, `${ic("trophy")} اعرض النتيجة`, "main")}</div>
        <div class="row">${sure === "z" ? b({ a: "zero" }, "أكيد؟ صفّر النقاط", "red") : `<button class="b ghost" data-s="z">صفّر النقاط</button>`}${b({ a: "cfg", k: "scores" }, S.cfg.scores ? "أخفِ النقاط من الشاشة" : "أظهر النقاط على الشاشة", "ghost")}</div>`;
    },
    set() {
      return `<div class="lab">الفرق (التغيير يصفّر النقاط)</div>${Object.entries(PRESETS).map(([k, p]) => b({ a: "preset", v: k }, p.n, `full ${S.preset === k ? "on" : "ghost"}`)).join("")}
        <div class="lab">أسماء الفرق</div>${S.teams.map((t, i) => `<label class="nm" style="--c:${t.c}"><input data-n="${i}" maxlength="18" value="${esc(t.n)}" aria-label="اسم الفريق ${i + 1}"></label>`).join("")}
        <div class="lab">عدد المربعات (يبدأ لوحة جديدة)</div><div class="row">${[12, 18, 24].map((v) => b({ a: "tiles", v }, v, `sm ${S.cfg.tiles === v ? "on" : ""}`)).join("")}</div>
        <div class="lab">وش يكون ورا المربعات</div><div class="row">${Object.entries(TYPES).map(([k, t]) => b({ a: "type", v: k }, `${S.cfg.types[k] ? ic("check") : ic("x")} ${t.n}`, `sm ${S.cfg.types[k] ? "on" : ""}`)).join("")}</div>
        <div class="lab">الشاشة</div><div class="row">${b({ a: "cfg", k: "light" }, `${ic(S.cfg.light ? "sun" : "moon")} ${S.cfg.light ? "فاتحة" : "داكنة"}`, "ghost")}${b({ a: "cfg", k: "sound" }, `${ic(S.cfg.sound ? "volume" : "volume-off")} الصوت ${S.cfg.sound ? "شغّال" : "مقفل"}`, "ghost")}</div>
        <div class="row">${b({ a: "go", to: "home" }, "شاشة الترحيب", "ghost")}${b({ a: "go", to: "dark" }, "شاشة هادئة", "ghost")}</div>
        <div class="lab">بداية جديدة</div>${sure === "r" ? b({ a: "reset" }, "أكيد؟ ابدأ كل شي من جديد", "red full") : `<button class="b ghost full" data-s="r">ابدأ من جديد (لوحة ونقاط)</button>`}`;
    },
  };
  const TABS = [["board", "grid-dots", "اللوحة"], ["games", "target", "الألعاب"], ["draw", "dice-5", "سحب"], ["time", "hourglass", "الوقت"], ["pts", "award", "النقاط"], ["set", "settings", "ضبط"]];

  function render() {
    if (!S) return;
    const f = document.activeElement;
    if (f && f.matches && f.matches("[data-n]") && root.contains(f)) return;
    const keep = root.querySelector(".pbody"), sc = keep ? keep.scrollTop : 0, key = tab + (S.item ? S.item.id + S.item.type : "");
    const inItem = S.screen === "item" && S.item && tab === "board";
    root.innerHTML = `<div class="ptop"><div><small>على الشاشة الحين</small><b>${S.screen === "item" && S.item ? TYPES[S.item.type].n : NAMES[S.screen]}</b></div>${b({ a: "undo" }, `${ic("arrow-back-up")} تراجع`, "ghost")}</div>
      <div class="pbody">${S.screen === "item" && S.item && tab !== "board" ? `<button class="b live full" data-t="board">فيه لعبة شغّالة: ارجع لها</button>` : ""}${!inItem && tab === "board" && S.screen !== "board" ? b({ a: "go", to: "board" }, `${ic("grid-dots")} اعرض اللوحة على الشاشة`, "main full") : ""}${inItem ? itemView() : V[tab]()}</div>
      <div class="ptabs">${TABS.map(([k, i, n]) => `<button type="button" data-t="${k}" aria-pressed="${tab === k}">${ic(i)}<span>${n}</span></button>`).join("")}</div>`;
    const nb = root.querySelector(".pbody"); if (nb && render.k === key) nb.scrollTop = sc; render.k = key;
  }
  root.addEventListener("click", (e) => {
    const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.t) { tab = x.dataset.t; sure = ""; render(); return; }
    if (x.dataset.o) { open = open === x.dataset.o ? "" : x.dataset.o; render(); return; }
    if (x.dataset.s) { sure = x.dataset.s; render(); setTimeout(() => { if (sure) { sure = ""; render(); } }, 4000); return; }
    if (x.dataset.c) { const c = JSON.parse(x.dataset.c); sure = ""; x.classList.add("hit"); if (navigator.vibrate) navigator.vibrate(12); if (["pick", "pickAny", "open", "drawOpen", "drawTurn"].includes(c.a)) tab = "board"; send(c); }
  });
  root.addEventListener("change", (e) => { if (e.target.dataset.n != null) { const i = +e.target.dataset.n, v = e.target.value; e.target.blur(); send({ a: "name", i, v }); } });
  root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.n != null) e.target.blur(); });
  setInterval(() => { const t = root.querySelector("[data-tv]"); if (t && S && S.timer.run) t.textContent = mmss(left()); }, 200);
  return { set(state) { S = state; at = Date.now(); render(); } };
}
