// عرض ألعاب المغامرين: قرار الكابتن · ذكي ولا مو ذكي · من أنا · فخ ولا آمن · تحدي الذاكرة
(() => {
  "use strict";
  const CAR = [
    { n: "أُحد", c: "#ef8a33" },
    { n: "قُباء", c: "#0a63e6" },
    { n: "القبلتين", c: "#1fa865" },
    { n: "العقيق", c: "#db0000" },
  ];
  const KEY = "show5-scores";
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ───────── المحتوى ─────────
  const C = (t, q, o, a, w) => ({ type: "case", t, q, o, a, w });
  const CAPTAIN = [
    C("الموقف 1", "الحكم صفّر نهاية الشوط، وأنت قدّام المرمى والكورة عندك.", ["أسدد بسرعة يمكن يحسبها", "أوقف وأسلّم الكورة", "أعترض على الحكم"], 2, "الصافرة = توقف فوري. هذا هو الانضباط."),
    C("الموقف 2", "المشرف قال: «الكل عند الخط». صاحبك يقول: خلنا نكمل لعب دقيقة.", ["أكمل معه دقيقة", "أنتظر لين ينادينا مرة ثانية", "أروح للخط وأقوله: تعال"], 3, "المنضبط ينفّذ من أول مرة، ويسحب صاحبه معه."),
    C("الموقف 3", "لقيت جوال مرمي في الملعب.", ["أسلّمه للمشرف", "آخذه لين أحد يسأل عنه", "أتركه مكانه"], 1, "الأمانة: ترجع الشي لصاحبه عن طريق المسؤول."),
    C("الموقف 4", "سجّلت هدف بيدك، والحكم ما شاف.", ["أسكت، الهدف هدف", "أحتفل بسرعة قبل ما ينتبه", "أقول للحكم"], 3, "اللاعب الكبير صادق حتى لو خسّره الصدق هدف."),
    C("الموقف 5", "خصمك طاح ويتألم، والكورة عندك والمرمى فاضي.", ["أسجّل بسرعة", "أطلّع الكورة برا عشان يتعالج", "أكمل وأشوف"], 2, "الروح الرياضية: سلامة اللاعب قبل الهدف."),
    C("الموقف 6", "وقت الديوان، صاحبك جنبك يسولف ويضحّكك.", ["أأشّر له بهدوء ونسمع", "أضحك معه", "أقول للمشرف بصوت عالي"], 1, "انضباطك يساعد صاحبك ينضبط، بدون فضيحة."),
    C("الموقف 7", "أمك قالت: «نوم الساعة 10»، وعندك مباراة فيفا ما خلصت.", ["أكملها للآخر", "أحفظها وأنام", "أقول خمس دقايق… وتصير ساعة"], 2, "الالتزام بالكلمة في البيت مثل الالتزام في الملعب."),
    C("الموقف 8", "قائد قافلتك اختار خطة ما عجبتك.", ["ألعب على كيفي", "أزعل وأقعد", "أقول رأيي بأدب، وألتزم بقرار الفريق"], 3, "الفريق المنضبط يتشاور… وبعدين يمشي على قرار واحد."),
    C("الموقف 9", "أذّن وأنتم في نص المباراة.", ["نوقف ونردد ونتجهز للصلاة", "نكمل الشوط", "اللي يبي يصلي يروح"], 1, "الصلاة في وقتها أول انضباط."),
    C("الموقف 10", "الحكم طلّع لك كرت أصفر وأنت شايف إنه غلطان.", ["أصرخ عليه", "أتقبّل وأكمل، وبعد المباراة أسأله بأدب", "أرمي الصدرية"], 2, "الاحترام ما يتوقف إذا القرار ضدك."),
    C("الموقف 11", "ولد من قافلة ثانية يتنمّر على ولد جديد.", ["أضحك معهم", "ما دخلني", "أوقف مع الجديد وأقول للمشرف"], 3, "اللي يسكت عن الظلم يشارك فيه."),
    C("الموقف 12", "قافلتك خسرت المباراة.", ["أصافح الخصم وأبارك له", "أطلع بدون ما أسلّم", "أقول: الحكم ظالم"], 1, "تخسر المباراة… بس ما تخسر أخلاقك."),
  ];
  const TF = ["صح ✔", "خطأ ✘"];
  const AI = [
    C("العبارة 1", "الذكاء الاصطناعي ممكن يغلط في الجواب.", TF, 1, "صح. لذلك تتحقق من جوابه دائمًا."),
    C("العبارة 2", "لازم أعطيه اسمي الكامل وعنوان بيتي عشان يساعدني أكثر.", TF, 2, "خطأ. ما تعطي أي برنامج معلوماتك الخاصة."),
    C("العبارة 3", "كل ما كان طلبي أوضح… كان الجواب أحسن.", TF, 1, "صح. مثل «روبوت الملعب»: الأمر الواضح = نتيجة صح."),
    C("العبارة 4", "الذكاء الاصطناعي يحس ويزعل ويفرح مثل الإنسان.", TF, 2, "خطأ. هو برنامج تعلّم من أمثلة كثيرة، ما يحس مثلنا."),
    C("العبارة 5", "أطلب منه يحل واجبي وأسلّمه باسمي بدون ما أفهمه.", TF, 2, "خطأ. ما تتعلم شي، وهذا غش. استخدمه يشرح لك."),
    C("العبارة 6", "ممكن يساعدني أفهم درس صعب بشرح أبسط.", TF, 1, "صح. هذا من أحسن استخداماته."),
    C("العبارة 7", "فيه صور وفيديوهات في النت مسوّاة بالذكاء الاصطناعي وهي مو حقيقية.", TF, 1, "صح. لا تصدّق كل صورة تشوفها."),
    C("العبارة 8", "إذا الذكاء الاصطناعي قال معلومة، تكون صحيحة مية بالمية.", TF, 2, "خطأ. اسأل كبير أو تحقق من مصدر موثوق."),
    C("العبارة 9", "فتح الجوال ببصمة الوجه يستخدم تقنية ذكية.", TF, 1, "صح. يتعرّف على ملامح وجهك."),
    C("العبارة 10", "الخرائط تقترح لك أسرع طريق بتقنيات ذكية.", TF, 1, "صح. تحسب الزحمة وتختار الطريق."),
    C("العبارة 11", "أستشير أهلي قبل ما أستخدم تطبيق ذكاء اصطناعي جديد.", TF, 1, "صح. أهلك أول فلتر أمان."),
    C("العبارة 12", "الذكاء الاصطناعي يعرف وش أبي بدون ما أقول له بوضوح.", TF, 2, "خطأ. ينفّذ اللي تقوله… فقل بوضوح."),
  ];
  const PLACES = [
    { clues: ["أنا في جنوب المدينة.", "اللي يتطهّر في بيته ويجي يصلي فيني، له أجر عمرة.", "أنا أول مسجد بُني في الإسلام… وعندكم قافلة باسمي!"], a: "مسجد قُباء 🕌" },
    { clues: ["أنا في شمال المدينة، كبير ولوني يميل للأحمر.", "صارت عندي غزوة في السنة الثالثة للهجرة، وعندي قبور الشهداء.", "النبي ﷺ قال عني: «يحبنا ونحبه»."], a: "جبل أُحد ⛰️" },
    { clues: ["أنا مسجد في غرب المدينة.", "الصحابة كانوا يصلّون فيني، وجاهم الخبر وهم في الصلاة.", "فيني تحوّلوا من بيت المقدس إلى الكعبة."], a: "مسجد القبلتين 🕌" },
    { clues: ["أنا وادي، ويجري فيني السيل وقت المطر.", "جاء للنبي ﷺ آتٍ من ربه وقال: صلِّ في هذا الوادي…", "اسمي «الوادي المبارك»… وعندكم قافلة باسمي!"], a: "وادي العقيق 🏞️" },
    { clues: ["أنا حفرة طويلة حفرها المسلمون بأيديهم.", "الفكرة كانت من الصحابي سلمان الفارسي.", "حميت المدينة في غزوة الأحزاب."], a: "الخندق ⛏️" },
    { clues: ["بناني النبي ﷺ مع الصحابة بعد الهجرة.", "فيني الروضة الشريفة.", "الصلاة فيني بألف صلاة فيما سواي إلا المسجد الحرام."], a: "المسجد النبوي 🕌" },
  ];
  const MEM_A = [["سلحفاة", "🐢"], ["دبدوب", "🧸"], ["صبار", "🌵"], ["جوز هند", "🥥"], ["كورة سلة", "🏀"], ["حمار وحشي", "🦓"], ["كشاف", "🔦"], ["عنب", "🍇"], ["قارب", "🛶"], ["أخطبوط", "🐙"], ["قفاز", "🧤"], ["قنفذ", "🦔"]];
  const MEM_B = [["هلال", "🌙"], ["ثعلب", "🦊"], ["هدف", "🎯"], ["عصير", "🧃"], ["مطافي", "🚒"], ["ببغاء", "🦜"], ["دونات", "🍩"], ["كأس", "🏆"], ["طوب", "🧱"], ["حوت", "🐳"], ["تلسكوب", "🔭"], ["ذرة", "🌽"]];
  const MSGS = [
    { app: "لعبة كورة أونلاين", from: "FREE_COINS_2026", av: "🎁", m: "مبروك!! فزت بـ 5000 كوينز 🎉 ادخل الرابط واكتب اسم حسابك وكلمة السر عشان نحوّلها لك.", v: 0, d: "هدية مجانية + كلمة سر = سرقة حساب. ما أرد، ما أعطي، أقول لأهلي." },
    { app: "رسالة نصية", from: "دعم اللعبة الرسمي", av: "🛡️", m: "حسابك بينقفل خلال ساعة! أرسل لنا الكود اللي وصلك برسالة الحين.", v: 0, d: "الكود اللي يجيك برسالة ما يعطيه أحد أبدًا، حتى لو قال إنه الدعم الرسمي." },
    { app: "دردشة اللعبة", from: "لاعب_ما_تعرفه", av: "👤", m: "انت لعيب 🔥 كم عمرك؟ وفي أي مدرسة؟ وين ساكن؟", v: 0, d: "العمر والمدرسة والحي معلومات خاصة. الغريب ما ياخذها." },
    { app: "قروب العائلة", from: "ولد خالتك", av: "👨‍👩‍👦", m: "العشا الليلة عند جدتي الساعة 8 لا تتأخرون 🙌", v: 1, d: "شخص تعرفه، وكلام عادي، وأهلك عارفين." },
    { rule: true },
    { app: "رسالة خاصة", from: "حساب جديد", av: "🙂", m: "أنا ولد عمري 11 مثلك 😄 خلنا نتكلم خاص… بس لا تقول لأهلك.", v: 0, d: "«لا تقول لأهلك» = فخ 100%. أي أحد يطلب السر من أهلك… قل لأهلك فورًا." },
    { app: "قروب الفصل", from: "صاحبك في الفصل", av: "📚", m: "وش واجب الرياضيات بكرة؟ صفحة كم؟", v: 1, d: "زميل تعرفه، وسؤال عادي." },
    { app: "دردشة اللعبة", from: "Pro_Gamer_SA", av: "🎮", m: "أعطيك سكن نادر مجاني 😍 بس صوّر لي بطاقة أبوك البنكية.", v: 0, d: "بطاقة البنك ما تنصوّر لأحد. هذي سرقة." },
    { app: "متجر التطبيقات", from: "المتجر الرسمي في جوالك", av: "⬇️", m: "يتوفر تحديث جديد للعبة. اضغط «تحديث».", v: 1, d: "التحديث من متجر الجوال الرسمي آمن. اسأل أهلك إذا ما تدري." },
    { app: "رسالة خاصة", from: "مدرب_أكاديمية", av: "⚽", m: "أرسل لي صورتك وصورة وجهك عشان أشوف إذا تصلح للفريق.", v: 0, d: "صورك ما ترسلها لغريب، حتى لو قال إنه مدرب." },
    { app: "رسالة خاصة", from: "رقم ما تعرفه", av: "🔗", m: "شوف هالفيديو المضحك عنك 😂😂 bit.ly/xxxx", v: 0, d: "الرابط من رقم ما تعرفه ما تفتحه. ممكن يسرق جوالك." },
    { app: "دردشة اللعبة", from: "صديق في اللعبة", av: "😠", m: "(صار يسب ويرسل كلام مو زين، ويقول: لو قلت لأحد بفضحك)", v: 0, d: "ما أرد، أحظره، وأقول لأهلي فورًا. التهديد هو الغلط، مو أنت." },
    { app: "رسالة خاصة", from: "واحد من اللعبة", av: "🏪", m: "بعطيك كوينز كثير لو قابلتني عند البقالة اللي جنبكم بكرة 👍", v: 0, d: "أخطر رسالة! أي غريب يبي يقابلك = تقول لأهلك فورًا." },
  ];


  const MODS = [
    {
      id: "cap", icon: "🧢", title: "قرار الكابتن", tag: "قيم · 12 موقف", desc: "مواقف من الملعب والبيت: وش يسوي الكابتن المنضبط؟ القافلة تتشاور وحكمها يرفع القرار.",
      slides: () => [
        { type: "title", k: "قيم الأسبوع: الانضباط", t: "قرار الكابتن 🧢", s: "الكابتن الحقيقي يبان في المواقف… مو بس في الأهداف." },
        { type: "rules", t: "القاعدة", items: [["1", "أقرأ الموقف و3 خيارات."], ["2", "همس 20 ثانية."], ["3", "عند «قرار!» كابتن القافلة يرفع 1 أو 2 أو 3."], ["4", "كل موقف كابتن جديد."]], foot: "الجواب الصح 2 · التشاور الهادئ 1" },
        ...CAPTAIN,
      ],
    },
    {
      id: "ai", icon: "🤖", title: "ذكي ولا مو ذكي؟", tag: "مهارة · بعد محطة أ. مهند", desc: "صح ولا خطأ عن الذكاء الاصطناعي واستخدامه بأمان. صح = إبهام فوق، خطأ = إبهام تحت.",
      slides: () => [
        { type: "title", k: "تحدي المحطة", t: "ذكي ولا مو ذكي؟ 🤖", s: "وش فهمتوا من أ. مهند؟ نشوف." },
        { type: "rules", t: "القاعدة", items: [["👍", "صح = إبهام فوق."], ["👎", "خطأ = إبهام تحت."], ["⏱", "10 ثواني، وعند الصافرة الكل يرفع مع بعض."], ["⭐", "القافلة اللي كلها صح 2 · ساكتة 1"]] },
        ...AI,
        { type: "rules", t: "قواعد الذكاء الاصطناعي الثلاث", items: [["1", "اطلب بوضوح."], ["2", "تحقق من الجواب."], ["3", "لا تعطي معلوماتك، واستشر أهلك."]] },
      ],
    },
    {
      id: "who", icon: "🕵️", title: "من أنا؟ معالم طيبة", tag: "قيم وهوية · 6 جولات", desc: "ثلاث تلميحات عن مكان في المدينة. كل ما عرفوه أبكر كسبوا أكثر: 3 ثم 2 ثم 1.",
      slides: () => [
        { type: "title", k: "هوية المدينة", t: "من أنا؟ 🕵️", s: "ثلاث تلميحات عن مكان في طيبة… واثنين منها أسماء قوافلكم!" },
        { type: "rules", t: "القاعدة", items: [["1", "أقرأ تلميح، والقوافل تتشاور همس."], ["✋", "القافلة اللي عرفت ترفع يدها، وأول وحدة تجاوب."], ["⭐", "من التلميح الأول 3 · الثاني 2 · الثالث 1."], ["✘", "الجواب الغلط يطلّع القافلة من هذي الجولة."]] },
        ...PLACES.map((p, i) => ({ type: "clue", t: "الجولة " + (i + 1), ...p })),
      ],
    },
    {
      id: "trap", icon: "🎣", title: "فخ ولا آمن؟", tag: "أمان رقمي · 12 رسالة", desc: "رسائل حقيقية تجيهم في الألعاب والجوال. فخ = يوقف، آمن = يجلس.",
      slides: () => [
        { type: "title", k: "أمان", t: "فخ ولا آمن؟ 🎣", s: "رسائل تجيكم كل يوم في الألعاب والجوال. وحدة منها ممكن تسرق حسابك… أو أكثر." },
        { type: "rules", t: "القاعدة", items: [["📩", "أقرأ الرسالة."], ["🧍", "عند الصافرة: فخ = وقوف."], ["🪑", "آمن = جلوس."], ["👉", "بعدها أختار واحد يقول: وش تسوي لو جتك؟"]], foot: "القافلة اللي كلها صح 2 · ساكتة وقت الكشف 1" },
        ...MSGS.map((m) => (m.rule ? { type: "rules", t: "القاعدة الذهبية", items: [["1", "ما أرد."], ["2", "ما أعطي: لا كلمة سر، ولا كود، ولا صورة، ولا عنوان."], ["3", "أقول لأهلي."]], foot: "أي أحد يقول «لا تقول لأهلك»… فخ 100%." } : { type: "msg", ...m })),
        { type: "rules", t: "لو وقعت في فخ؟", items: [["😌", "لا تخاف ولا تخبّي. الغلط على المحتال."], ["🗣️", "قل لأهلك فورًا."], ["🔒", "غيّر كلمة السر معهم."]] },
      ],
    },
    {
      id: "mem", icon: "🧠", title: "تحدي الذاكرة", tag: "مهارة · جولتين", desc: "12 صورة 40 ثانية، وبعدها أسأل بالأرقام. بالقصة المجنونة أو ملعب الذاكرة.",
      slides: () => [
        { type: "rules", t: "تحدي الذاكرة بين القوافل", items: [["⏱", "40 ثانية تشوف 12 صورة."], ["🧠", "استخدم القصة المجنونة أو ملعب الذاكرة."], ["👉", "أأشّر على ولد: «رقم 7؟»"], ["⭐", "صح 2 لقافلته · ساكتة 1"]] },
        { type: "mem", t: "الجولة 1", items: MEM_A, sec: 40, g4: true },
        { type: "mem", t: "الجولة 2", items: MEM_B, sec: 40, g4: true },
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
      $("#ttl").textContent = "ألعاب المغامرين"; $("#cnt").textContent = "";
      const el = h("div", "slide", `<p class="kick">المغامرون · نادي مهارة · حي الهجرة</p><h1>ألعاب المغامرين</h1><p class="lead">اختر اللعبة. كل لعبة مستقلة، وتقدر توقف وين ما تبي وترجع هنا.</p>`);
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
