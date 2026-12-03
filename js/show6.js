// ألعاب القيم: مزاد القيم · القيمة المخفية · لو خيّروك
(() => {
  "use strict";
  const CAR = [
    { n: "أُحد", c: "#ef8a33" },
    { n: "قُباء", c: "#0a63e6" },
    { n: "القبلتين", c: "#1fa865" },
    { n: "العقيق", c: "#db0000" },
  ];
  const KEY = "show6-scores";
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ───────── المحتوى ─────────
  // ── مزاد القيم ──
  const AUCTION = [
    { e: "🤝", n: "صاحب وفي ما يتركك أبد", v: 1 },
    { e: "📱", n: "أغلى جوال في السوق", v: 0 },
    { e: "🌟", n: "سمعة طيبة: الكل يثق فيك", v: 1 },
    { e: "📸", n: "مليون متابع", v: 0 },
    { e: "🤲", n: "رضا أبوك وأمك", v: 1 },
    { e: "🏆", n: "تفوز بالدوري… بالغش", v: 0 },
    { e: "💪", n: "صحة قوية لين تكبر", v: 1 },
    { e: "🏎️", n: "سيارة رياضية لما تكبر", v: 0 },
    { e: "💚", n: "قلب ما يحسد أحد", v: 1 },
    { e: "🎮", n: "ألعاب بلا حدود ولا وقت نوم", v: 0 },
    { e: "🧘", n: "الصبر وقت الزعل", v: 1 },
    { e: "🗣️", n: "كلمتك صادقة والكل يصدقها", v: 1 },
  ];
  const BUDGET = 100;
  const auc = { money: [BUDGET, BUDGET, BUDGET, BUDGET], owner: {}, price: {} };

  // ── القيمة المخفية ──
  const EMOJI = [
    { e: "👴🛍️ ➡️ 👦🤝", a: "احترام الكبير ومساعدته" },
    { e: "🍞 ✂️ ➗ 👬", a: "الكرم والمشاركة" },
    { e: "📢🕌 ➡️ 🎮⏸️ ➡️ 🏃", a: "الانضباط: الصلاة في وقتها" },
    { e: "👛 ➡️ 🔍 ➡️ 🧑‍🏫", a: "الأمانة" },
    { e: "⚽ 🤕 ➡️ 🤝🧴", a: "الروح الرياضية" },
    { e: "😡 ➡️ 😮‍💨 ➡️ 🙂", a: "الحِلم: كظم الغيظ" },
    { e: "🍪❓ ➡️ 🙋‍♂️ أنا اللي أكلته", a: "الصدق" },
    { e: "👩 📢 ➡️ 👦🏃 ➡️ 🧹🍽️", a: "بر الوالدين" },
    { e: "🧱 + 🧱 + 🧱 ➡️ 👬👬 ➡️ 🏠", a: "التعاون" },
    { e: "🌱 💧💧💧 ⏳ ➡️ 🌳", a: "الصبر" },
    { e: "🥤🗑️ ➡️ 🏞️✨", a: "النظافة" },
    { e: "🧑‍🦯 ➡️ 👦🤲 ➡️ 🚸", a: "الرحمة ومساعدة المحتاج" },
  ];

  // ── لو خيّروك ──
  const CHOICE = [
    { a: "تفوز بالمباراة بهدف غلط ما شافه الحكم", b: "تخسر وأنت صادق", m: "الفوز يُنسى… والصدق يبقى سمعة." },
    { a: "تكمل لعبك مع أصحابك", b: "تقوم لأمك اللي نادتك", m: "رضا الوالدين ما يتأجّل." },
    { a: "جائزة كبيرة لك لحالك", b: "جائزة أصغر لقافلتك كلها", m: "الفريق اللي يفرح سوا… يفوز سوا." },
    { a: "ولد جديد قاعد لحاله: تجلس معه وتفوّت لعبة", b: "تكمل لعبتك", m: "الرحمة تبدأ بخطوة صغيرة." },
    { a: "تقول لصاحبك الحقيقة وتزعّله شوي", b: "تجامله وتسكت", m: "الصاحب الحقيقي ينصح بأدب." },
    { a: "تعتذر قدّام الكل", b: "تسكت وتمشي", m: "الاعتذار قوة، مو ضعف." },
    { a: "تكون أحسن لاعب في الفريق", b: "تكون الكابتن اللي يرفع الكل", m: "ما فيه غلط… بس وش تختار ولماذا؟" },
    { a: "تنام الحين وتصحى للفجر", b: "تسهر وتفوّت الفجر", m: "الانضباط قرار تاخذه قبل… مو وقتها." },
  ];

  const MODS = [
    {
      id: "auc", icon: "🔨", title: "مزاد القيم", tag: "قيم · 20–25 د", desc: "كل قافلة معها 100 ريال وهمية. تشتري بالمزاد: جوال؟ شهرة؟ ولا صاحب وفي ورضا الوالدين؟ وفي الآخر نكشف وش اللي ما ينشرى.",
      slides: () => [
        { type: "title", k: "مزاد القيم", t: "مزاد القيم 🔨", s: "معكم 100 ريال… وش تشترون؟ فكّروا زين: فيه أشياء تبقى معكم طول العمر." },
        { type: "rules", t: "القاعدة", items: [["💰", "كل قافلة معها 100 ريال (وهمية)."], ["✋", "تزايد برفع اليد، وأقل زيادة 5."], ["🗣️", "الكابتن بس هو اللي يزايد. ولو قافلته اختلفت تشاوروا همس."], ["🔨", "«بيعت!» لأعلى سعر. والفلوس اللي تخلص ما ترجع."], ["🤫", "الصراخ وقت المزاد = القافلة ما تزايد على الشي اللي بعده."]], foot: "في الآخر نكشف: وش اللي اشتريتوه… ويبقى معكم؟" },
        ...AUCTION.map((x, i) => ({ type: "auction", i, ...x })),
        { type: "aucEnd" },
        { type: "rules", t: "نقاش (5 دقايق)", items: [["❓", "ليش اشتريتوا أول شي اشتريتوه؟"], ["😕", "وش الشي اللي ندمتوا ما اشتريتوه؟"], ["💡", "الصدق، والسمعة، ورضا الوالدين… تنشرى بفلوس؟ طيب كيف تنكسب؟"]], foot: "النقاط: 2 لكل «قيمة» اشترتها القافلة، و+2 لأقوى سبب في النقاش." },
      ],
    },
    {
      id: "emo", icon: "🔎", title: "القيمة المخفية", tag: "قيم · 10–15 د", desc: "قصة قصيرة بالإيموجي، والقوافل تكتشف وش القيمة المخفية فيها.",
      slides: () => [
        { type: "title", k: "ألغاز", t: "القيمة المخفية 🔎", s: "كل لغز قصة بالإيموجي… فيها قيمة. مين يكتشفها أول؟" },
        { type: "rules", t: "القاعدة", items: [["👀", "تشوفون القصة."], ["🤫", "همس 15 ثانية."], ["✋", "عند الصافرة القافلة اللي عرفت ترفع يدها، وأنا أختار مين يجاوب."], ["⭐", "صح 2 · وإذا قال موقف صار له فيه نفس القيمة +1"]] },
        ...EMOJI.map((x, i) => ({ type: "emoji", t: "اللغز " + (i + 1), ...x })),
      ],
    },
    {
      id: "wyr", icon: "⚖️", title: "لو خيّروك", tag: "قيم · 10–15 د", desc: "خيارين صعبين. القافلة تختار وتدافع عن اختيارها، والنقطة لأقوى سبب مو للخيار.",
      slides: () => [
        { type: "title", k: "نقاش", t: "لو خيّروك ⚖️", s: "ما فيه إجابة سهلة… فيه سبب قوي وسبب ضعيف." },
        { type: "rules", t: "القاعدة", items: [["🤫", "همس 15 ثانية: القافلة تختار."], ["👉", "عند الصافرة: الكابتن يأشّر يمين (أ) أو يسار (ب)."], ["🗣️", "أختار ولد يقول السبب بجملة."], ["⭐", "أقوى سبب 2 · القافلة ساكتة ومحترمة رأي غيرها 1"]] },
        ...CHOICE.map((x, i) => ({ type: "choice", t: "الاختيار " + (i + 1), ...x })),
      ],
    },
  ];
  // ───────── النقاط ─────────
  let scores = [0, 0, 0, 0];
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(s) && s.length === 4) scores = s.map(Number); } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(scores)); } catch (e) { /* ignore */ } };
  function drawScores() {
    const sc = $("#sc"); sc.innerHTML = "";
    CAR.forEach((c, i) => {
      const chip = h("div", "chip"); chip.style.setProperty("--c", c.c);
      chip.innerHTML = `<b>${c.n}</b><button data-i="${i}" data-d="-1" aria-label="ناقص">−</button><span class="p">${scores[i]}</span><button data-i="${i}" data-d="1" aria-label="زائد">+</button>`;
      sc.appendChild(chip);
    });
  }
  $("#sc").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    scores[+b.dataset.i] += +b.dataset.d; save(); drawScores();
    if (view === "board") render();
  });

  // ───────── المؤقت ─────────
  let tInt = null, actx = null;
  function beep(f = 880, d = 0.18, at = 0) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f; o.type = "square"; g.gain.value = 0.12;
      o.connect(g); g.connect(actx.destination);
      const t0 = actx.currentTime + at; o.start(t0); o.stop(t0 + d);
    } catch (e) { /* ignore */ }
  }
  function startTimer(sec, onEnd) {
    const tm = $("#timer"), num = $("#tnum"), ring = $("#ring");
    clearInterval(tInt); tm.classList.add("on"); tm.classList.remove("done");
    let left = sec; num.textContent = left; ring.style.setProperty("--a", "360deg");
    beep(660, 0.12);
    tInt = setInterval(() => {
      left--; num.textContent = Math.max(left, 0);
      ring.style.setProperty("--a", (left / sec) * 360 + "deg");
      if (left <= 3 && left > 0) beep(700, 0.08);
      if (left <= 0) {
        clearInterval(tInt); tm.classList.add("done"); num.textContent = "قرار!";
        beep(990, 0.25); beep(990, 0.25, 0.32); beep(990, 0.5, 0.64);
        setTimeout(() => { tm.classList.remove("on"); if (onEnd) onEnd(); }, 1400);
      }
    }, 1000);
  }
  $("#timer").addEventListener("click", () => { clearInterval(tInt); $("#timer").classList.remove("on"); });
  document.querySelectorAll(".tb[data-t]").forEach((b) => b.addEventListener("click", () => startTimer(+b.dataset.t)));

  // ───────── العرض ─────────
  let view = "home", mod = null, slides = [], idx = 0, cur = null;
  const stage = $("#stage");

  function itemsGrid(items, opts = {}) {
    const g = h("div", "grid" + (opts.g4 ? " g4" : ""));
    items.forEach(([w, e], i) => { g.appendChild(h("div", "it", `<span class="k">${i + 1}</span><div class="e">${e}</div><div class="w">${w}</div>`)); });
    return g;
  }

  const R = {
    title(s) { const el = h("div", "slide", `${s.k ? `<p class="kick">${s.k}</p>` : ""}<h1>${s.t}</h1><p class="lead">${s.s || ""}</p>`); return { el }; },
    rules(s) {
      const el = h("div", "slide", `<h2>${s.t}</h2>`);
      const ul = h("ul", "rules"); s.items.forEach(([a, b]) => ul.appendChild(h("li", "", `<b>${a}</b><span>${b}</span>`))); el.appendChild(ul);
      if (s.foot) el.appendChild(h("p", "hint", s.foot));
      return { el };
    },
    case(s) {
      const el = h("div", "slide", `<p class="kick">${s.t}</p><p class="case">${s.q}</p>`);
      const ops = h("div", "opts"); s.o.forEach((o, i) => ops.appendChild(h("div", "opt", `<span class="n">${i + 1}</span><span>${o}</span>`))); el.appendChild(ops);
      const why = h("div", "why", `✅ الجواب: <b>${s.a}</b> — ${s.w}`); why.hidden = true; el.appendChild(why);
      const acts = h("div", "acts"); const bT = h("button", "ab y", "⏱ 20 ثانية تشاور"); const bR = h("button", "ab", "👁 كشف الجواب");
      acts.append(bT, bR); el.appendChild(acts);
      let shown = false;
      const reveal = () => { if (shown) return false; shown = true; [...ops.children].forEach((c, i) => c.classList.add(i + 1 === s.a ? "ok" : "no")); why.hidden = false; return true; };
      bT.addEventListener("click", () => startTimer(20)); bR.addEventListener("click", reveal);
      return { el, step: reveal };
    },
    story(s) {
      const el = h("div", "slide", `<h2>${s.t}</h2>`); const box = h("div", "story"); el.appendChild(box);
      let n = 0; const add = () => { if (n >= s.lines.length) return false; box.appendChild(h("p", "", s.lines[n++])); return true; };
      const acts = h("div", "acts"); const b = h("button", "ab", "التالي في القصة"); b.addEventListener("click", add); acts.appendChild(b); el.appendChild(acts);
      el.appendChild(h("p", "hint", "بعد ما تخلص: خلّ الكل يعيد القصة معك بصوت واحد من الفيل إلى الذهب… وبعدها بالعكس."));
      return { el, step: add };
    },
    mem(s) {
      const el = h("div", "slide"); let state = s.sec ? "ready" : "hidden", asked = [], curQ = null, revIdx = 0, tmr = null;
      const draw = () => {
        el.innerHTML = `<p class="kick">${s.t}</p>`;
        if (state === "ready") {
          el.appendChild(h("h2", "", `${s.items.length} ${s.items.length > 10 ? "صورة" : "صور"} · ${s.sec} ثانية`));
          el.appendChild(h("p", "lead", "الكل جاهز؟ عيونكم على الشاشة… وأفواهكم مسكّرة."));
          const a = h("div", "acts"); const b = h("button", "ab y", "▶ ابدأ العرض"); b.addEventListener("click", go); a.appendChild(b); el.appendChild(a);
        } else if (state === "show") {
          el.appendChild(itemsGrid(s.items, s)); const bar = h("div", "bar"); const i = h("i"); bar.appendChild(i); el.appendChild(bar);
          requestAnimationFrame(() => { i.style.transitionDuration = s.sec + "s"; i.style.width = "0%"; });
          const a = h("div", "acts"); const b = h("button", "ab alt", "إخفاء الحين"); b.addEventListener("click", hide); a.appendChild(b); el.appendChild(a);
        } else if (state === "hidden" || state === "q") {
          const q = h("div", "qbox");
          if (state === "hidden") q.innerHTML = `<div class="big">؟</div><p class="lead">اختفت! الحين أسألكم بالأرقام.</p>`;
          else q.innerHTML = `<p class="lead">الكلمة رقم</p><div class="big">${curQ + 1}</div><div id="rv"></div>`;
          el.appendChild(q);
          const a = h("div", "acts"); a.style.justifyContent = "center";
          const b1 = h("button", "ab y", "🎲 اسأل رقم"); b1.addEventListener("click", ask);
          const b2 = h("button", "ab", "👁 كشف"); b2.addEventListener("click", rev); if (state !== "q") b2.disabled = true;
          const b3 = h("button", "ab alt", "📋 مراجعة بالترتيب"); b3.addEventListener("click", () => { state = "review"; revIdx = 0; draw(); });
          const b4 = h("button", "ab alt", "⟲ من البداية"); b4.addEventListener("click", () => { state = s.sec ? "ready" : "hidden"; asked = []; draw(); });
          a.append(b1, b2, b3, b4); el.appendChild(a);
          el.appendChild(h("p", "hint", "تأشّر على ولد من القافلة اللي دورها، وتضغط «كشف» بعد ما يجاوب."));
        } else if (state === "review") {
          el.appendChild(h("p", "lead", "كل واحد يثني إصبع على كل كلمة تذكّرها بمكانها الصح. آخر شي: كم إصبع؟ هذا رقمك."));
          el.appendChild(itemsGrid(s.items.slice(0, revIdx), s));
          const a = h("div", "acts"); const b = h("button", "ab", revIdx < s.items.length ? `الكلمة ${revIdx + 1}` : "خلصت ✔");
          b.addEventListener("click", () => { if (revIdx < s.items.length) { revIdx++; draw(); } }); const bb = h("button", "ab alt", "↩ رجوع للأسئلة"); bb.addEventListener("click", () => { state = "hidden"; draw(); });
          a.append(b, bb); el.appendChild(a);
        }
      };
      function go() { state = "show"; draw(); clearTimeout(tmr); tmr = setTimeout(hide, s.sec * 1000); beep(660, 0.12); }
      function hide() { clearTimeout(tmr); if (state !== "show") return; state = "hidden"; draw(); beep(990, 0.3); }
      function ask() { if (asked.length >= s.items.length) asked = []; const left = s.items.map((_, i) => i).filter((i) => !asked.includes(i)); curQ = shuffle(left)[0]; asked.push(curQ); state = "q"; draw(); }
      function rev() { const r = $("#rv", el); if (!r || r.childElementCount) return false; const [w, e] = s.items[curQ]; r.appendChild(h("div", "reveal", `${e} ${w}`)); return true; }
      draw();
      return {
        el, step() {
          if (state === "ready") { go(); return true; }
          if (state === "show") { hide(); return true; }
          if (state === "hidden") { ask(); return true; }
          if (state === "q") { if (rev()) return true; ask(); return true; }
          if (state === "review") { if (revIdx < s.items.length) { revIdx++; draw(); return true; } return false; }
          return false;
        }, leave() { clearTimeout(tmr); },
      };
    },
    pitch(s) {
      const el = h("div", "slide", `<h2>${s.t}</h2>`); const wrap = h("div", "pitchwrap"); el.appendChild(wrap);
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg"); svg.setAttribute("viewBox", "0 0 600 820"); svg.setAttribute("class", "pitch");
      svg.innerHTML = `<rect x="10" y="10" width="580" height="800" rx="18" fill="#1f8a4c" stroke="#fff" stroke-width="4"/>
        <line x1="10" y1="410" x2="590" y2="410" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="300" cy="410" r="70" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
        <rect x="150" y="660" width="300" height="150" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="150" y="10" width="300" height="150" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`;
      const nodes = PITCH.map((p) => {
        const g = document.createElementNS(svgNS, "g"); g.setAttribute("class", "pl"); g.setAttribute("transform", `translate(${p.x},${p.y})`);
        g.innerHTML = `<circle r="38"/><text class="num">${p.n}</text>`; svg.appendChild(g); return g;
      });
      wrap.appendChild(svg); const side = h("div", "side"); wrap.appendChild(side);
      let n = 0, q = null, order = shuffle(PITCH.map((_, i) => i)), qi = 0, rev = false;
      const setLabel = (i, word) => { const t = nodes[i].querySelector("text"); t.textContent = word ? PITCH[i].e : PITCH[i].n; t.setAttribute("class", word ? "em" : "num"); };
      const drawSide = () => {
        side.innerHTML = "";
        if (s.mode === "learn") {
          side.appendChild(h("p", "", "رقم القميص = المكان. نمشي بالترتيب:"));
          const ul = h("ul", "rules"); PITCH.slice(0, n).forEach((p) => ul.appendChild(h("li", "", `<b>${p.n}</b><span>${p.p}</span>`))); side.appendChild(ul);
          side.appendChild(h("p", "hint", "خلّهم يعدّونها معك بصوت واحد: واحد الحارس، اثنين الظهير الأيمن…"));
        } else if (s.mode === "place") {
          if (n === 0) side.appendChild(h("p", "", "كل لاعب ياخذ صورة غريبة. تخيّلها وهو يلعب!"));
          PITCH.slice(Math.max(0, n - 3), n).forEach((p) => side.appendChild(h("p", "", `<span class="tag">${p.n} · ${p.p}</span> ${p.e} <b>${p.w}</b>: ${p.s}`)));
          if (n >= PITCH.length) side.appendChild(h("p", "hint", "الحين امشوا معي على الملعب بصوت واحد: الحارس… بطريق! الظهير الأيمن… مكنسة!"));
        } else {
          if (q == null) side.appendChild(h("p", "", rev ? "بالعكس! من 11 إلى 1، الكل بصوت واحد." : "أأشّر على لاعب… وأنتم تقولون وش عنده."));
          else { side.appendChild(h("p", "", `<span class="tag">${PITCH[q].n}</span> ${PITCH[q].p}… وش عنده؟`)); }
          const a = h("div", "acts");
          const b1 = h("button", "ab y", "🎲 لاعب"); b1.addEventListener("click", askP);
          const b2 = h("button", "ab", "👁 كشف"); b2.addEventListener("click", revP);
          const b3 = h("button", "ab alt", "🔁 بالعكس"); b3.addEventListener("click", () => { rev = true; q = null; nodes.forEach((g, i) => { g.setAttribute("class", "pl"); setLabel(i, false); }); n = 0; drawSide(); });
          a.append(b1, b2, b3); side.appendChild(a);
        }
      };
      function addOne() {
        if (n >= PITCH.length) return false;
        const i = s.mode === "quiz" && rev ? PITCH.length - 1 - n : n;
        nodes[i].setAttribute("class", "pl on"); if (s.mode !== "learn") setLabel(i, true); n++; drawSide(); return true;
      }
      function askP() { if (q != null) { nodes[q].setAttribute("class", "pl"); setLabel(q, false); } if (qi >= order.length) { order = shuffle(order); qi = 0; } q = order[qi++]; nodes[q].setAttribute("class", "pl hl"); drawSide(); }
      function revP() { if (q == null) return false; if (nodes[q].querySelector("text.em")) return false; setLabel(q, true); return true; }
      drawSide();
      return {
        el, step() {
          if (s.mode === "quiz") { if (rev) return addOne(); if (q != null && revP()) return true; askP(); return true; }
          return addOne();
        },
      };
    },
    auction(s) {
      const el = h("div", "slide");
      let bidder = null, amt = 0;
      const draw = () => {
        const sold = auc.owner[s.i] != null;
        el.innerHTML = `<p class="kick">المزاد ${s.i + 1} من ${AUCTION.length}</p><div style="text-align:center"><div style="font-size:4.2em;line-height:1.1">${s.e}</div><h2 style="margin:.1em 0 .3em">${s.n}</h2></div>`;
        const st = h("div", "", `<div style="text-align:center;font-size:1.4em">${sold ? `🔨 بيعت لـ <b>${CAR[auc.owner[s.i]].n}</b> بـ <b>${auc.price[s.i]}</b> ريال` : bidder == null ? "السعر يبدأ من 10 ريال" : `أعلى سعر: <b>${amt}</b> ريال · ${CAR[bidder].n}`}</div>`);
        el.appendChild(st);
        const row = h("div", "grid g4"); row.style.marginTop = ".8em";
        CAR.forEach((c, i) => {
          const card = h("div", "it"); card.style.borderTop = `.35em solid ${c.c}`;
          card.innerHTML = `<div class="w">${c.n}</div><div style="font-family:Lalezar,sans-serif;font-size:1.6em">${auc.money[i]} ريال</div>`;
          if (!sold) {
            const bx = h("div", ""); bx.style.cssText = "display:flex;gap:.3em;justify-content:center;margin-top:.2em";
            [5, 10, 20].forEach((inc) => { const b = h("button", "ab alt", "+" + inc); b.style.cssText = "background:#152060;color:#fff;padding:.15em .5em;font-size:.85em"; b.addEventListener("click", () => { const nx = bidder == null ? Math.max(10, inc) : amt + inc; if (nx > auc.money[i]) return; bidder = i; amt = nx; draw(); }); bx.appendChild(b); });
            card.appendChild(bx);
          }
          row.appendChild(card);
        });
        el.appendChild(row);
        const ac = h("div", "acts"); ac.style.justifyContent = "center";
        if (!sold) {
          const bs = h("button", "ab y", "🔨 بيعت!"); bs.addEventListener("click", sell);
          const bn = h("button", "ab alt", "ما أحد زايد ← التالي"); bn.addEventListener("click", () => go(1));
          ac.append(bs, bn);
        } else { const bu = h("button", "ab alt", "↩ تراجع عن البيع"); bu.addEventListener("click", () => { auc.money[auc.owner[s.i]] += auc.price[s.i]; delete auc.owner[s.i]; delete auc.price[s.i]; bidder = null; amt = 0; draw(); }); ac.appendChild(bu); }
        el.appendChild(ac);
      };
      function sell() { if (bidder == null || auc.owner[s.i] != null) return false; auc.owner[s.i] = bidder; auc.price[s.i] = amt; auc.money[bidder] -= amt; beep(990, 0.3); draw(); return true; }
      draw();
      return { el, step: sell };
    },
    aucEnd() {
      const el = h("div", "slide", `<h2>وش اشترت كل قافلة؟</h2>`);
      const g = h("div", "grid g4");
      CAR.forEach((c, i) => {
        const its = AUCTION.map((x, k) => ({ ...x, k })).filter((x) => auc.owner[x.k] === i);
        const card = h("div", "it"); card.style.borderTop = `.35em solid ${c.c}`; card.style.textAlign = "start";
        card.innerHTML = `<div class="w" style="text-align:center">${c.n}</div>` + (its.length ? its.map((x) => `<div class="li" data-v="${x.v}" style="font-size:.85em;padding:.1em .2em;border-radius:.3em">${x.e} ${x.n} <small>(${auc.price[x.k]})</small></div>`).join("") : `<div style="font-size:.85em;text-align:center">ما اشترت شي</div>`) + `<div style="font-size:.8em;text-align:center;margin-top:.3em">باقي ${auc.money[i]} ريال</div>`;
        g.appendChild(card);
      });
      el.appendChild(g);
      const note = h("p", "lead", ""); note.style.marginTop = ".6em"; el.appendChild(note);
      let shown = false;
      const reveal = () => { if (shown) return false; shown = true; el.querySelectorAll(".li").forEach((d) => { if (d.dataset.v === "1") { d.style.background = "#c9f2d9"; d.style.fontWeight = "700"; } else { d.style.opacity = ".45"; d.style.textDecoration = "line-through"; } }); note.innerHTML = "💚 الأخضر: أشياء تبقى معك طول عمرك… وما تنشرى بفلوس أصلًا! تنكسب بأفعالك كل يوم."; return true; };
      const ac = h("div", "acts"); const b = h("button", "ab y", "👁 كشف: وش اللي ما ينشرى؟"); b.addEventListener("click", reveal); ac.appendChild(b); el.appendChild(ac);
      return { el, step: reveal };
    },
    emoji(s) {
      const el = h("div", "slide", `<p class="kick">${s.t}</p><div style="text-align:center;font-size:4.4em;line-height:1.3;margin:.3em 0;direction:ltr">${s.e}</div>`);
      const ans = h("div", "verdict", `<span class="v safe">${s.a}</span>`); ans.hidden = true;
      const ac = h("div", "acts"); ac.style.justifyContent = "center";
      const bt = h("button", "ab y", "⏱ 15 ثانية"); bt.addEventListener("click", () => startTimer(15));
      const br = h("button", "ab", "👁 كشف"); ac.append(bt, br); el.append(ac, ans);
      el.appendChild(h("p", "hint", "بعد الكشف: «مين صار له موقف فيه هذي القيمة؟» (+1 لقافلته)"));
      const reveal = () => { if (!ans.hidden) return false; ans.hidden = false; return true; };
      br.addEventListener("click", reveal);
      return { el, step: reveal };
    },
    choice(s) {
      const el = h("div", "slide", `<p class="kick">${s.t} · لو خيّروك…</p>`);
      const g = h("div", "cols2");
      g.innerHTML = `<div class="opt" style="flex-direction:column;align-items:stretch;min-height:6em;justify-content:center"><span class="n" style="align-self:center">أ</span><span style="text-align:center">${s.a}</span><small style="text-align:center;color:var(--muted)">👉 يمين</small></div><div class="opt" style="flex-direction:column;align-items:stretch;min-height:6em;justify-content:center"><span class="n" style="align-self:center">ب</span><span style="text-align:center">${s.b}</span><small style="text-align:center;color:var(--muted)">👈 يسار</small></div>`;
      el.appendChild(g);
      const m = h("div", "why", `💭 ${s.m}`); m.hidden = true;
      const ac = h("div", "acts"); ac.style.justifyContent = "center";
      const bt = h("button", "ab y", "⏱ 15 ثانية"); bt.addEventListener("click", () => startTimer(15));
      const br = h("button", "ab", "💭 كلمة المغامر"); ac.append(bt, br); el.append(ac, m);
      const reveal = () => { if (!m.hidden) return false; m.hidden = false; return true; };
      br.addEventListener("click", reveal);
      return { el, step: reveal };
    },
    clue(s) {
      const el = h("div", "slide", `<p class="kick">${s.t}</p><h2>من أنا؟</h2>`);
      const box = h("div", "story"); el.appendChild(box);
      const ans = h("div", "verdict", `<span class="v safe">${s.a}</span>`); ans.hidden = true;
      const pts = h("p", "hint", "إذا عرفتوها الحين: 3 نقاط");
      let n = 0;
      const add = () => { if (n < s.clues.length) { box.appendChild(h("p", "", `<b>تلميح ${n + 1}:</b> ${s.clues[n]}`)); n++; pts.textContent = n < s.clues.length ? `إذا عرفتوها الحين: ${4 - n} ${4 - n === 1 ? "نقطة" : "نقاط"}` : "آخر تلميح: 1 نقطة"; return true; } if (ans.hidden) { ans.hidden = false; return true; } return false; };
      const a = h("div", "acts"); const b1 = h("button", "ab", "التلميح التالي"); b1.addEventListener("click", () => { if (n < s.clues.length) add(); });
      const b2 = h("button", "ab y", "👁 كشف"); b2.addEventListener("click", () => { ans.hidden = false; });
      const b3 = h("button", "ab alt", "⏱ 10 ثواني"); b3.addEventListener("click", () => startTimer(10));
      a.append(b1, b3, b2); el.append(a, pts, ans); add();
      return { el, step: add };
    },
    msg(s) {
      const el = h("div", "slide");
      el.innerHTML = `<div class="chat"><div class="hd"><span class="av">${s.av}</span><div><b>${s.from}</b><small>${s.app}</small></div></div><div class="bd"><div class="bub">${s.m}</div></div></div>`;
      const ver = h("div", "verdict", `<span class="v ${s.v ? "safe" : "trap"}">${s.v ? "آمن ✅" : "فخ ⚠️"}</span><p>${s.d}</p>`); ver.hidden = true; el.appendChild(ver);
      const how = h("div", "how", "<span>🧍 فخ = وقوف</span><span>🪑 آمن = جلوس</span>"); el.appendChild(how);
      const a = h("div", "acts"); a.style.justifyContent = "center";
      const bT = h("button", "ab y", "⏱ 10 ثواني"); bT.addEventListener("click", () => startTimer(10));
      const bR = h("button", "ab", "👁 كشف"); a.append(bT, bR); el.appendChild(a);
      let shown = false; const reveal = () => { if (shown) return false; shown = true; ver.hidden = false; how.hidden = true; return true; };
      bR.addEventListener("click", reveal);
      return { el, step: reveal };
    },
  };

  function render() {
    if (cur && cur.leave) cur.leave(); cur = null; stage.innerHTML = "";
    if (view === "home") {
      $("#ttl").textContent = "ألعاب القيم"; $("#cnt").textContent = "";
      const el = h("div", "slide", `<p class="kick">المغامرون · نادي مهارة · حي الهجرة</p><h1>ألعاب القيم</h1><p class="lead">اختر اللعبة. كل لعبة مستقلة، وتقدر توقف وين ما تبي وترجع هنا.</p>`);
      const g = h("div", "home");
      MODS.forEach((m) => { const b = h("button", "mod", `<div class="i">${m.icon}</div><h3>${m.title}</h3><p>${m.desc}</p><span class="t">${m.tag}</span>`); b.addEventListener("click", () => open(m)); g.appendChild(b); });
      el.appendChild(g);
      el.appendChild(h("p", "hint", "المسافة = خطوة داخل الشريحة (كشف، التالي في القصة…) · الأسهم = شريحة · النقاط تحت تنحفظ في هذا الجهاز."));
      stage.appendChild(el); return;
    }
    if (view === "board") {
      $("#ttl").textContent = "نقاط الليلة"; $("#cnt").textContent = "";
      const el = h("div", "slide", `<h2>نقاط الليلة في العرض</h2>`); const bd = h("div", "board"); const mx = Math.max(1, ...scores.map((x) => Math.abs(x)));
      CAR.forEach((c, i) => { const col = h("div", "col"); col.style.setProperty("--c", c.c); col.innerHTML = `<div class="pp">${scores[i]}</div><div class="bar2" style="height:${Math.max(0, scores[i]) / mx * 75}%"></div><div class="nm">${c.n}</div>`; bd.appendChild(col); });
      el.appendChild(bd);
      const a = h("div", "acts"); const b = h("button", "ab alt", "تصفير (اضغط مرتين)"); let armed = false;
      b.addEventListener("click", () => { if (!armed) { armed = true; b.textContent = "متأكد؟ اضغط مرة ثانية"; setTimeout(() => { armed = false; b.textContent = "تصفير (اضغط مرتين)"; }, 3000); return; } scores = [0, 0, 0, 0]; save(); drawScores(); render(); });
      const bk = h("button", "ab", "↩ رجوع"); bk.addEventListener("click", () => { view = mod ? "mod" : "home"; render(); });
      a.append(bk, b); el.appendChild(a);
      el.appendChild(h("p", "hint", "انقل هذي الأرقام لشاشة «سريع» في منصة المغامرين آخر الفقرة."));
      stage.appendChild(el); return;
    }
    const s = slides[idx]; cur = R[s.type](s); stage.appendChild(cur.el);
    $("#ttl").textContent = mod.title; $("#cnt").textContent = `${idx + 1} / ${slides.length}`;
  }
  function open(m) { mod = m; slides = m.slides(); idx = 0; view = "mod"; render(); }
  function go(d) { if (view !== "mod") return; const n = idx + d; if (n < 0 || n >= slides.length) { if (n >= slides.length) { view = "home"; mod = null; render(); } return; } idx = n; render(); }
  function step() { if (view !== "mod") return; if (cur && cur.step && cur.step()) return; go(1); }

  $("#bPrev").addEventListener("click", () => go(-1));
  $("#bNext").addEventListener("click", () => go(1));
  $("#bStep").addEventListener("click", step);
  $("#bHome").addEventListener("click", () => { view = "home"; mod = null; render(); });
  $("#bBoard").addEventListener("click", () => { view = "board"; render(); });
  $("#bFs").addEventListener("click", () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* ignore */ } });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); }
    if (e.key === " " || e.key === "Enter" || e.key === "PageDown") { e.preventDefault(); step(); }
    else if (e.key === "ArrowLeft") go(1);
    else if (e.key === "ArrowRight" || e.key === "PageUp") go(-1);
    else if (e.key === "Escape") { $("#timer").classList.remove("on"); clearInterval(tInt); }
    else if (e.key === "t" || e.key === "ف") startTimer(20);
  });

  drawScores(); render();
})();
