// زر الإيقاف: مهارة التحكم في الغضب (المغامرون)
(() => {
  "use strict";
  const CAR = [
    { n: "أُحد", c: "#ef8a33" },
    { n: "قُباء", c: "#0a63e6" },
    { n: "القبلتين", c: "#1fa865" },
    { n: "العقيق", c: "#db0000" },
  ];
  const KEY = "show7-scores";
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ───────── المحتوى ─────────
  const C = (t, q, o, a, w) => ({ type: "case", t, q, o, a, w });
  const TF = ["صح ✔", "خطأ ✘"];
  const OPEN = [
    C("سؤال البداية", "مين الأقوى في رأيك؟", ["اللي يطيّح خصمه في الهوشة", "اللي صوته أعلى وقت الزعل", "اللي يملك نفسه وقت الغضب"], 3, "قال النبي ﷺ: «ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب» (متفق عليه)."),
  ];
  const METER = [
    "واحد أخذ مكانك في الطابور.",
    "الحكم طلّع لك كرت… وأنت شايفه ظلم.",
    "النت انقطع وأنت فايز في فيفا.",
    "أحد تكلّم عن أهلك بكلمة مو زينة.",
  ];
  const MYTHS = [
    C("خرافة ولا حقيقة؟ 1", "الغضب شعور طبيعي… والمشكلة في وش تسوي فيه.", TF, 1, "صح. كلنا نعصّب. البطل اللي يعرف وش يسوي بعدها."),
    C("خرافة ولا حقيقة؟ 2", "إذا عصّبت، اضرب المخدة أو اركض بقوة عشان «تفضّي» غضبك.", TF, 2, "خطأ. مراجعة علمية جمعت دراسات كثيرة (2024) لقت إن التفريغ والجري ما يخففون الغضب، اللي ينفع هو التهدئة: التنفس البطيء والهدوء."),
    C("خرافة ولا حقيقة؟ 3", "التنفس البطيء (زفير أطول من الشهيق) يهدّي جسمك.", TF, 1, "صح. الزفير الطويل يقول لجسمك: «الوضع آمن»."),
    C("خرافة ولا حقيقة؟ 4", "اللي يعصّب بسرعة ويرفع صوته… هو الأقوى.", TF, 2, "خطأ. الأقوى اللي يملك نفسه، مثل ما قال النبي ﷺ."),
    C("خرافة ولا حقيقة؟ 5", "وقت ما تعصّب، دماغك المفكّر يشتغل أحسن من العادة.", TF, 2, "خطأ. «الغطا ينفتح» (تذكرون اليد؟) والقبطان يطلع من الشغل… لذلك نقرر غلط وقت الغضب."),
    C("خرافة ولا حقيقة؟ 6", "إذا عصّبت وأنت واقف… تجلس.", TF, 1, "صح. قال النبي ﷺ: «إذا غضب أحدكم وهو قائم فليجلس، فإن ذهب عنه الغضب وإلا فليضطجع» (رواه أبو داود)."),
  ];
  const CASES = [
    C("الموقف 1", "خصمك دفّك بقوة في المباراة… والحكم ما صفّر.", ["أدفّه أقوى", "أوقف، أتنفس، وأكمل، وأكلّم الحكم بهدوء بعدين", "أطلع من المباراة زعلان"], 2, "زر الإيقاف يخليك تكمل وأنت المسيطر، مو هو."),
    C("الموقف 2", "أخوك الصغير سحب يد التحكم وأنت في نص المباراة.", ["أصرخ وأسحبها منه", "أرمي يد التحكم", "أوقف اللعبة وأقوله بهدوء: رجّعها، وبعدين نلعب سوا"], 3, "الهدوء يرجّع لك حقك… والصراخ يخسّرك اللعبة وأخوك."),
    C("الموقف 3", "واحد في القيمز يسبّك ويستهزئ فيك.", ["أكتمه أو أطلع، وما أرد، وأقول لأهلي إذا كرّرها", "أرد عليه بسبّ أقوى", "أرمي الجوال"], 1, "اللي يسبّ يبيك تعصّب. لا تعطيه اللي يبيه."),
    C("الموقف 4", "زميلك في القافلة ضيّع فرصة سهلة.", ["أصرخ: وش سويت!", "أقول: ولا يهمك، الجاية", "ما أمرر له مرة ثانية"], 2, "كلمتك الهادية ترجّع ثقته… والفريق يكسب."),
    C("الموقف 5", "حسّيت وجهك حار وقلبك يدق وأنت تتهاوش.", ["هذي إشارة: أبتعد خطوتين وأتنفس", "أكمل الهوشة", "أصرخ أعلى منه"], 1, "جسمك يعطيك إنذار قبل الانفجار… اسمعه."),
    C("الموقف 6", "واحد ضحك عليك في الفصل وأنت معصّب مرة.", ["أرد عليه بكلمة تجرحه", "أضربه بعد الحصة", "أقول: أعوذ بالله من الشيطان الرجيم، وأبتعد"], 3, "قال النبي ﷺ عن رجل غضبان: «إني لأعلم كلمة لو قالها لذهب عنه ما يجد: أعوذ بالله من الشيطان الرجيم» (متفق عليه)."),
  ];


  const BERLIN = [
    { type: "scene", m: "برلين · 9 يوليو 2006", mood: "dark", lines: ["نهائي كأس العالم… فرنسا ضد إيطاليا.", "الملعب مليان… والعالم كله قدّام الشاشات.", "في الملعب لاعب رقم 10… كابتن فرنسا.", "أعلن قبل البطولة إن هذي آخر مباراة في حياته.", "اسمه… <b style='color:#f7c531'>زين الدين زيدان</b>."] },
    { type: "scene", m: "الدقيقة 7", mood: "gold", lines: ["ضربة جزاء لفرنسا!", "زيدان قدّام بوفون… أفضل حارس في العالم وقتها.", "يسدد بهدوء عجيب… الكورة ترتفع، تضرب العارضة…", "وتدخل! ⚽ 1–0 لفرنسا.", "الأسطورة يودّع مثل ما يليق فيه؟"] },
    { type: "scene", m: "الدقيقة 19", mood: "blue", lines: ["ركنية لإيطاليا…", "ماتيراتزي، مدافع إيطاليا، يطير برأسه… هدف! ⚽", "1–1.", "والمباراة تمشي… لين الوقت الإضافي."] },
    { type: "scene", m: "الوقت الإضافي", mood: "gold", lines: ["كرة عرضية… زيدان يرتقي!", "رأسية قوية… هدف أكيد!", "بوفون يطير… ويبعدها! 🧤", "زيدان يحط يده على راسه…"] },
    { type: "pause", q: "تخيل إنك زيدان: آخر مباراة في حياتك، والفرصة الذهبية راحت… وش تحس؟", o: ["😤 قهر", "😐 عادي", "🔥 حماس أكثر"], r: "كلها مشاعر طبيعية… بس انتبهوا: المشاعر لها أرقام. 🌡️" },
    { type: "scene", m: "الدقيقة 110", mood: "red", lines: ["عشر دقايق… ويخلص العمر الكروي كله.", "ماتيراتزي يمشي جنب زيدان… يتكلمون.", "ماتيراتزي يقول له كلمة مسيئة عن أهله.", "زيدان يمشي… خطوة… خطوتين…", "ويوقف."] },
    { type: "pause", q: "وش تتوقع سوّى زيدان؟", o: ["كمّل يمشي وما رد", "رد عليه بكلمة", "رجع له…"], r: "رجع له… ونطحه برأسه في صدره. وطاح ماتيراتزي على الأرض. 😮" },
    { type: "scene", m: "الدقيقة 110", mood: "red", lines: ["الحكم يجي… 🟥 الكرت الأحمر.", "زيدان يطلع من الملعب…", "ويمر جنب كأس العالم… وما يقدر يلمسه.", "آخر مشهد لأسطورة… وهو مطرود."] },
    { type: "scene", m: "النهاية", mood: "dark", lines: ["فرنسا تكمل بعشرة لاعبين.", "ضربات الترجيح: إيطاليا 5 – فرنسا 3.", "إيطاليا بطلة العالم. 🏆", "والغريب؟ اختاروا زيدان أفضل لاعب في البطولة… بس العالم للحين يتذكر النطحة.", "<b style='color:#f7c531'>احفظوا الدقيقة 110… بنرجع لها آخر الساعة.</b>"] },
  ];
  const STATUE = [
    { type: "title", k: "تجربة", t: "تحدي التمثال 🗿", s: "الحين نجرّب زر الإيقاف بأجسامنا… مو بالكلام." },
    { type: "rules", t: "القاعدة", items: [["🗿", "ولد من قافلة يجلس «تمثال»: وجه هادي، ما يضحك ولا يتحرك."], ["🤪", "اثنين من قافلة ثانية يحاولون يضحّكونه: وجوه وأصوات مضحكة بس."], ["🚫", "ممنوع اللمس، وممنوع أي كلمة عن أحد أو عن أهله."], ["⏱", "30 ثانية. صمد = نقطتين لقافلته. والمحاولة النظيفة = نقطة للقافلة الثانية."], ["🌬️", "سرّ التمثال: تنفس 4 · 4 · 6 وركّز في نقطة وحدة."]], foot: "الجولات: أُحد ← قُباء · قُباء ← القبلتين · القبلتين ← العقيق · العقيق ← أُحد. اضغط ⏱ 30 فوق." },
  ];
  const RETURN = [
    { type: "title", k: "نرجع لبرلين", t: "الدقيقة 110 ⏱️", s: "الحين وأنتم تعرفون الحارس والقبطان والمقياس وزر الإيقاف… نرجع للقصة." },
    { type: "ask", q: "في الدقيقة 110… مين كان يسوق زيدان: الحارس ولا القبطان؟", h: "الحارس 🔥. الغطا انفتح في ثانية… وأفضل لاعب في العالم صار يقرر غلط." },
    { type: "ask", q: "كم كان رقم غضبه على المقياس؟ ومتى كان يقدر يضغط زر الإيقاف؟", h: "لما وقف بعد خطوتين… كانت عنده ثانية: يسكت، يكمّل مشي، يتنفس، يبتعد." },
    { type: "ask", q: "ماتيراتزي ليش قال الكلمة؟ وش كان يبي؟", h: "يبي يطلّعه من المباراة… وزيدان عطاه اللي يبيه بالضبط." },
    { type: "ask", q: "وش خسر زيدان؟ ووش خسر فريقه؟", h: "خسر آخر مباراة في حياته، وصورته قدّام العالم… وفريقه كمّل بعشرة وخسر الكأس." },
    { type: "ask", q: "بعد أيام طلع زيدان على التلفزيون واعتذر… تتوقعون اعتذر لمين بالذات؟", h: "للأطفال 🧒. اعتذر للجمهور وخصوصًا للأطفال اللي شافوه… لأنه يعرف إنهم يقلدونه." },
    { type: "ask", q: "حسب الحديث اللي عرفناه أول الساعة… مين «الشديد» الحقيقي؟ ولو كنت مكانه في الدقيقة 110 وش بتسوي؟", h: "«إنما الشديد الذي يملك نفسه عند الغضب». الأسطورة مو بس اللي يسجّل… الأسطورة اللي يملك نفسه في الدقيقة 110." },
  ];

  const MODS = [
    {
      id: "stop", icon: "⏸️", title: "زر الإيقاف", tag: "مهارة وقيمة · 60 د", desc: "قصة «ليلة برلين»، ثم الدماغ في يدك، مقياس الغضب، خرافة ولا حقيقة، التنفس، تحدي التمثال، مواقف، خطة زر الإيقاف، والرجعة للقصة.",
      slides: () => [
        { type: "title", k: "قبل كل شي… قصة", t: "ليلة برلين 🏟️", s: "قصة حقيقية… صارت قدّام العالم كله. ركّزوا في كل دقيقة." },
        ...BERLIN,
        { type: "title", k: "ساعة المهارة", t: "زر الإيقاف ⏸️", s: "الليلة نتعلم أقوى مهارة في الملعب والبيت." },
        ...OPEN,
        { type: "title", k: "الجزء 1", t: "الدماغ في يدك ✋", s: "ارفعوا يدكم… الحين بنشوف وش يصير داخل راسك لما تعصّب." },
        { type: "hand" },
        { type: "title", k: "الجزء 2", t: "مقياس الغضب 🌡️", s: "نفس الموقف… كل واحد فينا يعصّب بدرجة. اعرف رقمك." },
        { type: "rules", t: "القاعدة", items: [["👀", "أقرأ الموقف."], ["✋", "عند الصافرة كل واحد يرفع رقم غضبه بأصابعه: من 1 لين 10."], ["🙅", "ما فيه رقم غلط، وما أحد يعلّق على رقم غيره."]] },
        ...METER.map((m, i) => ({ type: "meter", t: "الموقف " + (i + 1), q: m })),
        { type: "title", k: "الجزء 3", t: "خرافة ولا حقيقة؟ 🤔", s: "👍 حقيقة · 👎 خرافة. القافلة اللي كلها صح: نقطتين." },
        ...MYTHS,
        { type: "title", k: "الجزء 4", t: "تدريب التنفس 🌬️", s: "أسرع زر إيقاف عندك… في صدرك. الكل يجرّب معي." },
        { type: "breath" },
        ...STATUE,
        { type: "title", k: "الجزء 5", t: "وش تسوي؟ 🎯", s: "مواقف حقيقية. القافلة تتشاور همس، والكابتن يرفع رقم القرار." },
        ...CASES,
        { type: "plan" },
        ...RETURN,
        { type: "rules", t: "تحدي الليلة والأسبوع", items: [["⚽", "الدوري الليلة: اللي يستخدم زر الإيقاف بدل الاحتجاج على الحكم أو زميله… نقطة لقافلته."], ["🏠", "التحدي المنزلي: علّم أهلك «الدماغ في يدك»، وجرّبوا التنفس 4-4-6 سوا."], ["📝", "الخميس الجاي: قل لقائدك موقف استخدمت فيه زر الإيقاف."]] },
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
    scene(s) {
      const bg = { dark: "linear-gradient(160deg,#05081f,#141c4d)", gold: "linear-gradient(160deg,#2a1d05,#5a3e0b)", blue: "linear-gradient(160deg,#061a3a,#0d3b7a)", red: "linear-gradient(160deg,#2a0508,#6b0d16)" }[s.mood] || "";
      const el = h("div", "slide");
      el.style.cssText = `background:${bg};border-radius:1.2em;padding:1.2em 1.6em;box-shadow:0 1em 3em rgba(0,0,0,.4)`;
      el.innerHTML = `<div style="display:inline-block;background:#f7c531;color:#111;font-family:Lalezar,sans-serif;font-size:1.5em;padding:.05em .7em;border-radius:.4em;margin-bottom:.5em">⏱ ${s.m}</div>`;
      const box = h("div", "story"); el.appendChild(box);
      let n = 0;
      const add = () => { if (n >= s.lines.length) return false; const p = h("p", "", s.lines[n++]); p.style.cssText = "font-size:1.6em;background:rgba(255,255,255,.06);border-inline-start-color:" + (s.mood === "red" ? "#ff3b4d" : "#f7c531"); box.appendChild(p); if (s.mood === "red" && n === s.lines.length) beep(180, 0.4); return true; };
      add();
      el.appendChild(h("p", "hint", "اقرأها بصوت المعلّق 🎙️ · «خطوة» للسطر اللي بعده"));
      return { el, step: add };
    },
    pause(s) {
      const el = h("div", "slide", `<p class="kick">⏸️ وقفة</p><p class="case">${s.q}</p>`);
      const ops = h("div", "opts"); s.o.forEach((o, i) => ops.appendChild(h("div", "opt", `<span class="n">${i + 1}</span><span>${o}</span>`))); el.appendChild(ops);
      const r = h("div", "why", s.r); r.hidden = true; el.appendChild(r);
      el.appendChild(h("p", "hint", "خلّهم يرفعون 1 أو 2 أو 3 على الصافرة، واسمع جوابين قبل الكشف."));
      const ac = h("div", "acts"); const bt = h("button", "ab y", "⏱ 10 ثواني"); bt.addEventListener("click", () => startTimer(10)); const br = h("button", "ab", "👁 وش صار؟"); ac.append(bt, br); el.appendChild(ac);
      const rev = () => { if (!r.hidden) return false; r.hidden = false; return true; };
      br.addEventListener("click", rev);
      return { el, step: rev };
    },
    ask(s) {
      const el = h("div", "slide", `<p class="kick">❓ نرجع لبرلين</p><p class="case" style="font-size:1.7em">${s.q}</p>`);
      const r = h("div", "why", "💡 " + s.h); r.hidden = true; el.appendChild(r);
      el.appendChild(h("p", "hint", "اسمع 2–3 أجوبة من قوافل مختلفة قبل ما تكشف. الجواب الذكي: نقطة لقافلته."));
      const ac = h("div", "acts"); const br = h("button", "ab", "💡 الخلاصة"); ac.appendChild(br); el.appendChild(ac);
      const rev = () => { if (!r.hidden) return false; r.hidden = false; return true; };
      br.addEventListener("click", rev);
      return { el, step: rev };
    },
    hand() {
      const el = h("div", "slide");
      el.innerHTML = `<h2>الدماغ في يدك ✋</h2>`;
      const wrap = h("div", "pitchwrap");
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 600 600"); svg.setAttribute("class", "pitch");
      const xs = [215, 268, 321, 374];
      svg.innerHTML = `<rect x="190" y="300" width="230" height="230" rx="60" fill="#f3c9a3" stroke="#152060" stroke-width="5"/>
        <rect x="210" y="300" width="230" height="40" fill="#f3c9a3"/>
        <g id="thumb"><rect x="215" y="355" width="170" height="58" rx="29" fill="#ff5a5f" stroke="#152060" stroke-width="5"/><text x="300" y="392" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">الحارس 🔥</text></g>
        ${xs.map((x, i) => `<g class="fg" style="transform-box:view-box;transform-origin:${x + 22}px 305px;transition:transform .9s cubic-bezier(.5,1.6,.5,1) ${i * 0.06}s"><rect x="${x}" y="${i === 0 || i === 3 ? 150 : 120}" width="45" height="${i === 0 || i === 3 ? 160 : 190}" rx="22" fill="#ffd9b8" stroke="#152060" stroke-width="5"/></g>`).join("")}
        <text id="capt" x="300" y="100" text-anchor="middle" font-size="30" font-weight="700" fill="#f7c531"></text>`;
      wrap.appendChild(svg);
      const side = h("div", "side"); wrap.appendChild(side); el.appendChild(wrap);
      const fg = () => [...svg.querySelectorAll(".fg")];
      const STEPS = [
        { st: "open", t: "✋ ارفع يدك وافتحها. <b>الكف</b> = جسمك وأنفاسك." },
        { st: "open", t: "👍 دخّل الإبهام في الكف. هذا <b>«الحارس»</b>: الغضب والخوف. يحميك بسرعة… بس ما يفكّر." },
        { st: "closed", t: "✊ سكّر أصابعك على الإبهام. الأصابع = <b>«القبطان»</b>: العقل اللي يفكّر ويقرر ويحسب العواقب. الحين القبطان ماسك الحارس 👌" },
        { st: "flip", t: "🔥 لما تعصّب مرة… <b>الغطا ينفتح</b>: الأصابع تطير، والحارس هو اللي يسوق! هنا تقول كلام تندم عليه وتسوي أشياء تندم عليها." },
        { st: "closed", t: "⏸️ <b>زر الإيقاف</b> يرجّع القبطان: تسكت، تجلس، تتنفس… والأصابع ترجع تسكّر على الإبهام." },
        { st: "closed", t: "💡 الكل يسويها معي: افتح… سكّر… «انفتح الغطا!»… «زر الإيقاف!». <br><small>الفكرة من الطبيب النفسي دان سيغل، وهي تشبيه يقرّب الصورة.</small>" },
      ];
      let n = 0;
      const apply = () => {
        const s = STEPS[n];
        const up = s.st !== "closed";
        fg().forEach((g) => { g.style.transform = up ? "rotate(0deg)" : "rotate(180deg)"; });
        svg.querySelector("#thumb").style.opacity = n === 0 ? ".25" : "1";
        svg.querySelector("#thumb rect").setAttribute("fill", s.st === "flip" ? "#ff1f3d" : "#ff5a5f");
        svg.querySelector("#capt").textContent = s.st === "flip" ? "انفتح الغطا! 🔥" : s.st === "closed" ? "القبطان ماسك ✅" : "";
        svg.style.filter = s.st === "flip" ? "drop-shadow(0 0 30px rgba(255,40,60,.9))" : "none";
        side.innerHTML = `<p class="kick">${n + 1} / ${STEPS.length}</p><p style="font-size:1.35em;line-height:1.6">${s.t}</p>`;
        const ac = h("div", "acts"); const b = h("button", "ab y", n < STEPS.length - 1 ? "التالي ←" : "✔ خلصنا"); b.addEventListener("click", step); ac.appendChild(b); side.appendChild(ac);
      };
      function step() { if (n >= STEPS.length - 1) return false; n++; apply(); if (STEPS[n].st === "flip") beep(220, 0.35); return true; }
      apply();
      return { el, step };
    },
    meter(s) {
      const el = h("div", "slide", `<p class="kick">${s.t} · مقياس الغضب</p><p class="case" style="margin-bottom:.4em">${s.q}</p>`);
      const wrap = h("div", "cols2"); wrap.style.alignItems = "center";
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 200 420"); svg.style.cssText = "width:100%;max-height:52vh";
      const col = (i) => (i < 3 ? "#1fa865" : i < 6 ? "#f7c531" : "#e8343f");
      svg.innerHTML = `<rect x="70" y="10" width="60" height="330" rx="30" fill="rgba(255,255,255,.12)" stroke="#fff" stroke-width="4"/><circle cx="100" cy="370" r="42" fill="#e8343f" stroke="#fff" stroke-width="4"/>` +
        Array.from({ length: 10 }, (_, i) => `<rect class="seg" data-i="${i}" x="80" y="${310 - i * 31}" width="40" height="27" rx="8" fill="${col(i)}" opacity=".15" style="transition:opacity .25s ${i * 0.04}s"/><text x="150" y="${330 - i * 31}" fill="#fff" font-size="20" font-weight="700">${i + 1}</text>`).join("");
      const side = h("div", "");
      const btns = h("div", "grid"); btns.style.gridTemplateColumns = "repeat(5,1fr)";
      const msg = h("div", "why"); msg.hidden = true;
      const ZONES = [
        [3, "🟢 هادي", "تقدر تتصرف بعقل. تكلّم بهدوء، أو اتركها تمر."],
        [6, "🟡 انتبه!", "جسمك بدأ يعطيك إشارات: وجه حار، قبضة، نفس سريع. هنا أسهل وقت تضغط زر الإيقاف."],
        [10, "🔴 زر الإيقاف الآن!", "الغطا قريب ينفتح. اسكت، اجلس، تنفس، ابتعد خطوتين… وبعدين تكلّم."],
      ];
      const set = (v) => { svg.querySelectorAll(".seg").forEach((r) => { r.setAttribute("opacity", +r.dataset.i < v ? "1" : ".15"); }); const z = ZONES.find((z) => v <= z[0]); msg.hidden = false; msg.innerHTML = `<b>${v} · ${z[1]}</b><br>${z[2]}`; if (v >= 7) beep(260, 0.2); };
      for (let i = 1; i <= 10; i++) { const b = h("button", "ab alt", String(i)); b.style.cssText = `padding:.35em 0;background:${col(i - 1)};color:${i > 3 && i < 7 ? "#1b1b1b" : "#fff"}`; b.addEventListener("click", () => set(i)); btns.appendChild(b); }
      side.append(h("p", "lead", "كم رقم غضبك؟ ارفعوا أصابعكم… وأنا أضغط الرقم اللي رفعه أكثر واحد."), btns, msg);
      const ac = h("div", "acts"); const bt = h("button", "ab y", "⏱ 10 ثواني"); bt.addEventListener("click", () => startTimer(10)); ac.appendChild(bt); side.appendChild(ac);
      side.appendChild(h("p", "hint", "اسأل: «مين رقمه 2؟ ومين 8؟ ليش؟» نفس الموقف… وأرقامنا مختلفة."));
      wrap.append(svg, side); el.appendChild(wrap);
      return { el };
    },
    breath() {
      const el = h("div", "slide"); el.style.textAlign = "center";
      el.innerHTML = `<h2>تنفّس 4 · 4 · 6</h2><p class="lead">شهيق من الأنف 4 · احبس 4 · زفير بطيء من الفم 6. ثلاث مرات، الكل مع بعض.</p>`;
      const ball = h("div", ""); ball.style.cssText = "width:6em;height:6em;margin:.6em auto .3em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8fe3ff,#2f7fd6);box-shadow:0 0 40px rgba(143,227,255,.6);transform:scale(.6);transition:transform 4s ease-in-out;display:grid;place-items:center;font-family:Lalezar,sans-serif;font-size:2.4em";
      const lab = h("div", "big", ""); lab.style.fontSize = "2em";
      const cnt = h("p", "lead", "");
      el.append(ball, lab, cnt);
      const ac = h("div", "acts"); ac.style.justifyContent = "center"; const b = h("button", "ab y", "▶ ابدأ"); ac.appendChild(b); el.appendChild(ac);
      let timer = null, running = false;
      const PH = [["شهيق 👃", 4, 1.25], ["احبس ✋", 4, 1.25], ["زفير 🌬️", 6, 0.6]];
      const run = () => {
        if (running) return false; running = true; let cyc = 0, p = 0, left = PH[0][1];
        const show = () => { lab.textContent = PH[p][0]; ball.textContent = left; cnt.textContent = `المرة ${cyc + 1} من 3`; };
        ball.style.transitionDuration = PH[0][1] + "s"; ball.style.transform = `scale(${PH[0][2]})`; show(); beep(520, 0.1);
        timer = setInterval(() => {
          left--;
          if (left <= 0) {
            p++; if (p >= PH.length) { p = 0; cyc++; }
            if (cyc >= 3) { clearInterval(timer); running = false; lab.textContent = "أحسن؟ 😌"; ball.textContent = "✔"; ball.style.transform = "scale(.8)"; cnt.textContent = "هذا زر الإيقاف اللي معك في كل مكان: الملعب، الفصل، البيت."; beep(880, 0.3); return; }
            left = PH[p][1]; ball.style.transitionDuration = PH[p][1] + "s"; ball.style.transform = `scale(${PH[p][2]})`; beep(p === 0 ? 520 : p === 1 ? 600 : 440, 0.08);
          }
          show();
        }, 1000);
        return true;
      };
      b.addEventListener("click", run);
      return { el, step: run, leave() { clearInterval(timer); } };
    },
    plan() {
      const el = h("div", "slide", `<h2>خطة زر الإيقاف ⏸️</h2>`);
      const P = [
        ["1", "👀 ألاحظ", "إشارات جسمي: وجه حار، قبضة، قلب يدق، صوت يعلى."],
        ["2", "⏸️ أوقف", "أسكت. إذا واقف أجلس. أقول: أعوذ بالله من الشيطان الرجيم."],
        ["3", "🌬️ أتنفس", "4 · 4 · 6 ثلاث مرات. أو أبتعد خطوتين."],
        ["4", "🗣️ أتصرف", "أتكلم بهدوء، أو أطلب كبير، أو أتركها تعدّي."],
      ];
      const g = h("div", "rules"); el.appendChild(g);
      let n = 0;
      const add = () => { if (n >= P.length) return false; const [a, b2, c] = P[n++]; g.appendChild(h("li", "", `<b>${a}</b><span><b>${b2}</b> — ${c}</span>`)); if (n === P.length) el.appendChild(h("p", "lead", "«لا تغضب» (رواه البخاري)… ولو غضبت: اضغط الزر.")); return true; };
      const ac = h("div", "acts"); const b = h("button", "ab", "الخطوة التالية"); b.addEventListener("click", add); ac.appendChild(b); el.appendChild(ac);
      add();
      return { el, step: add };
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
      $("#ttl").textContent = "زر الإيقاف"; $("#cnt").textContent = "";
      const el = h("div", "slide", `<p class="kick">المغامرون · نادي مهارة · حي الهجرة</p><h1>زر الإيقاف ⏸️</h1><p class="lead">ساعة المهارة: كيف تملك نفسك وقت الغضب. اضغط البطاقة وابدأ.</p>`);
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
