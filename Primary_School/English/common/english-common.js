(function () {
  "use strict";
  if (window.__KYC_ENGLISH_COMMON_LOADED__) return;
  window.__KYC_ENGLISH_COMMON_LOADED__ = true;

  /* ---------------- Web Speech API (en-GB / en-HK preferred) ---------------- */
  var cachedVoice = null;

  function pickBritishVoice() {
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || !window.speechSynthesis.getVoices) {
        return null;
      }
      var voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      var preferred = [
        function (v) { return /^en-GB$/i.test(v.lang) && /Google UK English|Libby|Sonia|Ryan|Daniel|Kate|Serena/i.test(v.name); },
        function (v) { return /^en-GB$/i.test(v.lang); },
        function (v) { return /^en-HK$/i.test(v.lang); },
        function (v) { return /^en-AU$/i.test(v.lang); },
        function (v) { return /^en[-_]/i.test(v.lang); }
      ];
      for (var i = 0; i < preferred.length; i++) {
        var found = voices.find(preferred[i]);
        if (found) return found;
      }
    } catch (_e) {}
    return null;
  }

  try {
    if (typeof window !== "undefined" && window.speechSynthesis && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () {
        cachedVoice = pickBritishVoice();
      };
    }
  } catch (_e) {}

  function stopSpeech() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (_e) {}
  }

  function speak(text, opts) {
    if (!text) return false;
    opts = opts || {};
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        return false;
      }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = opts.lang || "en-GB";
      u.rate = typeof opts.rate === "number" ? opts.rate : (opts.slow ? 0.78 : 0.95);
      u.pitch = typeof opts.pitch === "number" ? opts.pitch : 1.0;
      var v = cachedVoice || pickBritishVoice();
      if (v) {
        cachedVoice = v;
        u.voice = v;
      }
      if (typeof opts.onend === "function") u.onend = opts.onend;
      if (typeof opts.onerror === "function") u.onerror = opts.onerror;
      window.speechSynthesis.speak(u);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function shuffle(arr) {
    var copy = (arr || []).slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /* ---------------- React 18 UMD Shared Components ---------------- */
  function createReactHelpers() {
    var R = window.React;
    if (!R) {
      return {
        SpeakButton: function () { return null; },
        TopBar: function () { return null; },
        Footer: function () { return null; }
      };
    }
    var h = R.createElement;

    function SpeakButton(props) {
      var text = props.text || "";
      var slow = Boolean(props.slow);
      var label = props.label;
      var cls = props.className ||
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 active:scale-95 text-sky-800 text-xs sm:text-sm font-bold transition shadow-sm border border-sky-200 cursor-pointer";
      return h(
        "button",
        {
          type: "button",
          "aria-label": "Listen: " + text,
          title: slow ? "Listen slowly (British English)" : "Listen (British English)",
          className: cls,
          onClick: function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            speak(text, { slow: slow });
          }
        },
        h("span", { "aria-hidden": "true" }, slow ? "🐢" : "🔊"),
        label ? h("span", null, label) : null
      );
    }

    var GRADE_THEMES = {
      P1: "from-emerald-500 to-teal-500",
      P2: "from-sky-500 to-cyan-500",
      P3: "from-blue-500 to-indigo-500",
      P4: "from-violet-500 to-purple-500",
      P5: "from-fuchsia-500 to-pink-500",
      P6: "from-rose-500 to-amber-500"
    };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "Primary English";
      var zhTitle = props.zhTitle || "";
      var strand = props.strand || "";
      var showZh = Boolean(props.showZh);
      var onToggleZh = props.onToggleZh;
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../index.html";
      var grad = GRADE_THEMES[grade] || "from-sky-500 to-indigo-500";

      return h(
        "header",
        { className: "w-full max-w-5xl mx-auto pt-14 sm:pt-5 pb-4 px-3 sm:px-4" },
        h(
          "div",
          { className: "flex flex-wrap items-center justify-between gap-2 mb-3" },
          h(
            "nav",
            { className: "flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold" },
            h(
              "a",
              {
                href: backHref,
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-indigo-700 border border-slate-200 shadow-sm transition"
              },
              "← ",
              grade + " English"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-sky-700 border border-slate-200/80 transition"
              },
              "English Hub"
            )
          ),
          h(
            "div",
            { className: "flex flex-wrap items-center gap-2" },
            typeof onToggleSlow === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleSlow,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (slowAudio
                        ? "bg-amber-100 text-amber-900 border-amber-300 shadow-sm"
                        : "bg-white/90 text-slate-600 border-slate-200 hover:bg-slate-50")
                  },
                  slowAudio ? "🐢 Slow Audio: ON" : "🔊 Normal Speed"
                )
              : null,
            typeof onToggleZh === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleZh,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (showZh
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showZh ? "中/EN 中文輔助：開" : "中/EN 中文輔助：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/90 backdrop-blur-md border border-white/80 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                grade + " · HK EDB English"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            showZh && zhTitle
              ? h("p", { className: "text-sm sm:text-base font-semibold text-indigo-700 mt-0.5" }, zhTitle)
              : null
          ),
          h(SpeakButton, {
            text: title,
            slow: slowAudio,
            label: "Read Title",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-slate-200/70" },
        h(
          "p",
          { className: "italic mb-1 text-slate-600" },
          "But God made the earth by his power; he founded the world by his wisdom and stretched out the heavens by his understanding. Jeremiah 10:12"
        ),
        h(
          "p",
          { className: "text-xs mb-2 text-slate-500" },
          "「耶和華用能力創造大地，用智慧建立世界，用聰明鋪張穹蒼。」 耶利米書 10:12"
        ),
        h(
          "p",
          { className: "text-xs text-slate-400" },
          "© 2025 Education Engineering Portfolio · Hong Kong Primary English (en-GB) · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- Gifted English Challenge Bank (P1–P6, 3 Tiers, HK en-GB) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "Tier 1 · Vocabulary & Phonics (Starters)",
        q: "Which phrase uses 'a' or 'an' correctly?",
        options: ["an umbrella", "a apple", "an book", "a orange"],
        ans: 0,
        enTip: "Use 'an' before a vowel sound: an apple, an egg, an ice cream, an orange, an umbrella.",
        zhTip: "元音發音前要用 an（如 an umbrella、an apple），輔音發音前用 a。"
      },
      {
        tier: "Tier 2 · Grammar Precision",
        q: "Choose the correct sentence:",
        options: ["My mum and I are happy.", "My mum and I is happy.", "My mum and I am happy.", "Me and my mum is happy."],
        ans: 0,
        enTip: "'My mum and I' refers to two people (we), so we use the plural verb 'are'.",
        zhTip: "My mum and I 代表兩個人（等於 we），所以要用複數動詞 are。"
      },
      {
        tier: "Tier 3 · Gifted Proofreading",
        q: "Spot and fix the error: 'There are two box on the desk.'",
        options: ["There are two boxes on the desk.", "There is two box on the desk.", "There are two boxs on the desk.", "There are a boxes on the desk."],
        ans: 0,
        enTip: "Nouns ending in -s, -x, -ch or -sh take '-es' in the plural: box → boxes.",
        zhTip: "以 -s、-x、-ch、-sh 結尾的名詞變複數要加 -es，所以 box 要寫成 boxes。"
      }
    ],
    P2: [
      {
        tier: "Tier 1 · HK British English",
        q: "How do you travel when you walk to school?",
        options: ["I go to school on foot.", "I go to school by foot.", "I go to school in foot.", "I go to school at foot."],
        ans: 0,
        enTip: "We use 'by' for vehicles (by MTR, by bus, by ferry), but always 'on foot' for walking!",
        zhTip: "乘搭交通工具用 by（如 by MTR、by bus），但步行必須用 on foot！"
      },
      {
        tier: "Tier 2 · Grammar Precision",
        q: "Look! Tom and his sister ___ in the park right now.",
        options: ["are running", "is running", "are runing", "runs"],
        ans: 0,
        enTip: "'Look!' signals Present Continuous. 'run' doubles the final 'n' → 'running', with plural 'are'.",
        zhTip: "Look! 表示現在進行式；run 為短元音＋單輔音結尾，要雙寫 n 變成 running，複數主語配 are。"
      },
      {
        tier: "Tier 3 · Gifted Proofreading",
        q: "Which sentence uses 'play' and 'the' correctly?",
        options: ["Amy plays the piano, and Ben plays football.", "Amy plays piano, and Ben plays the football.", "Amy plays the piano, and Ben plays the football.", "Amy play the piano, and Ben play football."],
        ans: 0,
        enTip: "Use 'the' before musical instruments (play the piano), and NO 'the' before sports (play football).",
        zhTip: "樂器前要加 the（play the piano），球類運動前不加 the（play football）。"
      }
    ],
    P3: [
      {
        tier: "Tier 1 · Past Tense Accuracy",
        q: "Choose the correct question about yesterday:",
        options: ["Did you go to Ocean Park yesterday?", "Did you went to Ocean Park yesterday?", "Do you went to Ocean Park yesterday?", "Were you go to Ocean Park yesterday?"],
        ans: 0,
        enTip: "After the auxiliary 'Did', always use the base form of the verb (Did you go…?), never 'went'.",
        zhTip: "助動詞 Did 後面必須接動詞原形（go），不可寫成 Did you went。"
      },
      {
        tier: "Tier 2 · Connective Precision",
        q: "Choose the grammatically correct sentence:",
        options: ["Because it was raining, we stayed indoors.", "Because it was raining, so we stayed indoors.", "It was raining, because we stayed indoors.", "So it was raining, we stayed indoors."],
        ans: 0,
        enTip: "In English, NEVER use 'because' and 'so' together in the same sentence — pick one!",
        zhTip: "英文中切忌在同一句同時使用 because 和 so（受中文「因為……所以……」影響），只可用其中一個！"
      },
      {
        tier: "Tier 3 · Gifted Proofreading",
        q: "Which sentence has NO error in irregular plurals and prepositions?",
        options: ["The children brushed their teeth at night.", "The childs brushed their tooths at night.", "The children brushed their teeth on night.", "The childrens brushed their teeth in night."],
        ans: 0,
        enTip: "'child → children', 'tooth → teeth', and we always say 'at night' (not 'in/on night').",
        zhTip: "不規則複數為 children 與 teeth，而「在晚上」固定配搭介詞 at night。"
      }
    ],
    P4: [
      {
        tier: "Tier 1 · Conditional Logic",
        q: "Complete the Type 1 Conditional: 'If it ___ tomorrow, the Sports Day will be cancelled.'",
        options: ["rains", "will rain", "rained", "is rain"],
        ans: 0,
        enTip: "In a Type 1 conditional, the 'if'-clause uses Simple Present ('rains'), never 'will rain'.",
        zhTip: "第一類條件句中，if 從句必須用一般現在式（rains），主句才用 will；切忌寫 If it will rain。"
      },
      {
        tier: "Tier 2 · Present Perfect vs Past",
        q: "Miss Wong ___ at our school in Sha Tin since 2019.",
        options: ["has taught", "taught", "teaches", "was teaching"],
        ans: 0,
        enTip: "'Since + starting point (2019)' shows an action continuing up to now → Present Perfect ('has taught').",
        zhTip: "since 2019 表示從過去持續至今，應用現在完成式 has taught。"
      },
      {
        tier: "Tier 3 · Gifted Proofreading",
        q: "Choose the ONLY sentence with zero errors:",
        options: ["Although the hike was tiring, everyone enjoyed themselves.", "Although the hike was tiring, but everyone enjoyed themselves.", "Although the hike was tiring, everyone enjoy himself.", "Although the hike was tired, everyone enjoyed themselves."],
        ans: 0,
        enTip: "Never pair 'although' with 'but'; 'tiring' describes the hike (-ing); 'everyone' takes past 'enjoyed'.",
        zhTip: "although 不可與 but 同用；形容遠足令人疲倦用 tiring（非 tired）。"
      }
    ],
    P5: [
      {
        tier: "Tier 1 · Active vs Passive",
        q: "Rewrite in Past Passive: 'Workers built the Hong Kong-Zhuhai-Macao Bridge in 2018.'",
        options: [
          "The Hong Kong-Zhuhai-Macao Bridge was built in 2018.",
          "The Hong Kong-Zhuhai-Macao Bridge is built in 2018.",
          "The Hong Kong-Zhuhai-Macao Bridge built in 2018.",
          "The Hong Kong-Zhuhai-Macao Bridge were built in 2018."
        ],
        ans: 0,
        enTip: "Singular subject + specific past year (2018) → 'was + past participle (built)'.",
        zhTip: "單數主語加上過去年份 2018，過去被動語態應為 was built。"
      },
      {
        tier: "Tier 2 · Verb Patterns",
        q: "I look forward to ___ from you soon, and I am used to ___ early.",
        options: ["hearing / waking up", "hear / wake up", "hearing / wake up", "hear / waking up"],
        ans: 0,
        enTip: "Both 'look forward to' and 'be used to' end in the preposition 'to', so both require a gerund (-ing)!",
        zhTip: "look forward to 與 be used to 中的 to 均為介詞，後面必須接動名詞（-ing）：hearing 與 waking up。"
      },
      {
        tier: "Tier 3 · Gifted Proofreading",
        q: "Select the accurate sentence with 'unless' and Second Conditional:",
        options: [
          "If I were you, I wouldn't leave unless the rain stopped.",
          "If I am you, I wouldn't leave unless it didn't rain.",
          "If I were you, I won't leave unless the rain not stopped.",
          "If I was you, I wouldn't left unless the rain stops."
        ],
        ans: 0,
        enTip: "Second Conditional uses 'If I were you, I would/wouldn't + base'; 'unless' already means 'if not'.",
        zhTip: "第二類虛擬條件句用 If I were you + would/wouldn't；unless 本身含否定意思，不可重複加 not。"
      }
    ],
    P6: [
      {
        tier: "Tier 1 · Reported Questions (HKAT Trap)",
        q: "Convert to Reported Speech: She asked me, 'Where does your cousin live?'",
        options: [
          "She asked me where my cousin lived.",
          "She asked me where did my cousin live.",
          "She asked me where does my cousin live.",
          "She asked me where lived my cousin."
        ],
        ans: 0,
        enTip: "Reported questions use STATEMENT word order (subject + verb) with backshifted tense and NO 'do/did'!",
        zhTip: "間接疑問句必須改回陳述句語序（主語＋動詞），時態後移並刪去助動詞 does/did。"
      },
      {
        tier: "Tier 2 · Subject-Verb Agreement & Concession",
        q: "___ the heavy rain, each of the runners ___ determined to finish.",
        options: ["Despite / was", "Although / was", "Despite / were", "In spite / was"],
        ans: 0,
        enTip: "'Despite' takes a noun phrase ('the heavy rain'); 'Each of + plural noun' takes a SINGULAR verb ('was').",
        zhTip: "Despite 後接名詞短語；Each of + 複數名詞 作主語時必須配單數動詞（was）。"
      },
      {
        tier: "Tier 3 · Gifted Inversion & Formal Letter",
        q: "Which sentence uses inversion AND formal sign-off rules accurately?",
        options: [
          "Not only did she win the medal, but she also broke the record. (Dear Sir/Madam → Yours faithfully)",
          "Not only she won the medal, but she also broke the record. (Dear Sir/Madam → Yours sincerely)",
          "Not only did she won the medal, but she also broke the record. (Dear Mr Lam → Yours faithfully)",
          "Not only had she win the medal, she broke the record. (Dear Sir/Madam → Best wishes)"
        ],
        ans: 0,
        enTip: "'Not only' at the start triggers auxiliary inversion ('did she win'); 'Dear Sir/Madam' pairs with 'Yours faithfully'.",
        zhTip: "Not only 置於句首須倒裝（did she win）；正式書信若以 Dear Sir/Madam 開頭，結尾必用 Yours faithfully。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/English\/(P[1-6])\/\d+_/i);
    return m ? m[1].toUpperCase() : null;
  }

  /* ---------------- Anti-Overlap Docking Controller (0 Badge Overlaps) ---------------- */
  function createAntiOverlapController(pillEl) {
    if (!pillEl) return;
    var DOCK_STYLES = {
      "top-left":      { top: "12px", left: "12px", bottom: "auto", right: "auto", transform: "none" },
      "bottom-left":   { top: "auto", left: "12px", bottom: "12px", right: "auto", transform: "none" },
      "bottom-right":  { top: "auto", left: "auto", bottom: "12px", right: "12px", transform: "none" },
      "bottom-center": { top: "auto", left: "50%",  bottom: "12px", right: "auto", transform: "translateX(-50%)" }
    };

    function applyDock(name) {
      var st = DOCK_STYLES[name] || DOCK_STYLES["bottom-left"];
      pillEl.style.top = st.top;
      pillEl.style.left = st.left;
      pillEl.style.bottom = st.bottom;
      pillEl.style.right = st.right;
      pillEl.style.transform = st.transform;
      pillEl.setAttribute("data-dock", name);
    }

    function rectOverlapArea(a, b, pad) {
      var ox = Math.min(a.right + pad, b.right) - Math.max(a.left - pad, b.left);
      var oy = Math.min(a.bottom + pad, b.bottom) - Math.max(a.top - pad, b.top);
      return (ox > 0 && oy > 0) ? ox * oy : 0;
    }

    function getObstacles() {
      var vw = window.innerWidth || 1280;
      var vh = window.innerHeight || 800;
      var nodes = document.querySelectorAll("h1, h2, h3, header a, header button, nav a, nav button, button, a");
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el === pillEl || pillEl.contains(el)) continue;
        if (el.closest && el.closest("#kyc-en-modal")) continue;
        var st = window.getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) continue;
        var r = el.getBoundingClientRect();
        if (r.width < 12 || r.height < 12) continue;
        if (r.width > vw * 0.85 && r.height > vh * 0.5) continue;
        list.push({ rect: r, isHeading: /^H[1-3]$/.test(el.tagName) });
      }
      return list;
    }

    function reposition() {
      var candidates = ["top-left", "bottom-left", "bottom-right", "bottom-center"];
      var obstacles = getObstacles();
      var bestDock = "bottom-left";
      var bestScore = Infinity;

      for (var c = 0; c < candidates.length; c++) {
        var name = candidates[c];
        applyDock(name);
        var pr = pillEl.getBoundingClientRect();
        var score = 0;
        for (var j = 0; j < obstacles.length; j++) {
          var area = rectOverlapArea(pr, obstacles[j].rect, 6);
          if (area > 0) {
            score += area * (obstacles[j].isHeading ? 4 : 1);
          }
        }
        if (score === 0) {
          return;
        }
        if (score < bestScore) {
          bestScore = score;
          bestDock = name;
        }
      }
      applyDock(bestDock);
    }

    var timer = null;
    function schedule() {
      if (timer) clearTimeout(timer);
      timer = setTimeout(reposition, 80);
    }

    setTimeout(reposition, 120);
    setTimeout(reposition, 550);
    setTimeout(reposition, 1300);
    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);
    try {
      if (typeof MutationObserver !== "undefined" && document.body) {
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var tgt = muts[i].target;
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-en-pill") || tgt.closest("#kyc-en-modal")))) {
              continue;
            }
            schedule();
            break;
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    } catch (_e) {}
  }

  function mountGiftedChallenge() {
    var grade = detectLessonGrade();
    if (!grade) return;
    if (document.getElementById("kyc-en-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};

    var style = document.createElement("style");
    style.textContent =
      "#kyc-en-pill{position:fixed;top:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#4f46e5,#0284c7);color:#fff;font:700 12px/1.2 'Nunito','Noto Sans TC',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(37,99,235,.32);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-en-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(37,99,235,.42);}" +
      "#kyc-en-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-en-modal.open{display:flex;}" +
      ".kyc-en-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Nunito','Noto Sans TC',system-ui,sans-serif;}" +
      ".kyc-en-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#f8fafc;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-en-opt:hover{border-color:#6366f1;background:#eef2ff;}" +
      ".kyc-en-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-en-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-en-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "🌟 Gifted " + grade + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-en-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-en-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#4f46e5;letter-spacing:.08em;text-transform:uppercase;'>HK EDB Gifted English · " + grade + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優英文三階挑戰 · Gifted Challenge</div>";
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "✕ Close";
      closeBtn.style.cssText = "padding:6px 12px;border-radius:9999px;background:#f1f5f9;border:1px solid #cbd5e1;font-weight:700;font-size:12px;cursor:pointer;color:#334155;";
      closeBtn.onclick = function () { modal.classList.remove("open"); };
      header.appendChild(titleBox);
      header.appendChild(closeBtn);
      card.appendChild(header);

      items.forEach(function (item, idx) {
        var box = document.createElement("div");
        box.style.cssText = "border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#eef2ff;color:#4338ca;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 Listen";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#e0f2fe;color:#0369a1;border:none;cursor:pointer;";
        audioBtn.onclick = function () { speak(item.q); };
        topRow.appendChild(badge);
        topRow.appendChild(audioBtn);
        box.appendChild(topRow);

        var qEl = document.createElement("div");
        qEl.style.cssText = "font-size:15px;font-weight:800;color:#0f172a;margin-bottom:8px;";
        qEl.textContent = (idx + 1) + ". " + item.q;
        box.appendChild(qEl);

        var fb = document.createElement("div");
        fb.style.cssText = "display:none;margin-top:10px;padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.5;";

        var opts = shuffle(item.options.map(function (txt, oi) { return { txt: txt, isAns: oi === item.ans }; }));
        opts.forEach(function (opt) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "kyc-en-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-en-opt");
            for (var s = 0; s < siblings.length; s++) {
              siblings[s].classList.remove("ok", "bad");
            }
            if (opt.isAns) {
              btn.classList.add("ok");
              solved[idx] = true;
              updatePillText();
              fb.style.display = "block";
              fb.style.background = "#ecfdf5";
              fb.style.color = "#065f46";
              fb.innerHTML = "<strong>✓ Brilliant!</strong> " + item.enTip + "<div style='margin-top:4px;color:#047857;'>" + item.zhTip + "</div>";
            } else {
              btn.classList.add("bad");
              fb.style.display = "block";
              fb.style.background = "#fef2f2";
              fb.style.color = "#991b1b";
              fb.innerHTML = "<strong>✗ Try again!</strong> " + item.zhTip;
            }
          };
          box.appendChild(btn);
        });

        box.appendChild(fb);
        card.appendChild(box);
      });

      modal.innerHTML = "";
      modal.appendChild(card);
    }

    pill.onclick = function () {
      if (!modal.firstChild) renderModal();
      modal.classList.add("open");
    };
    modal.onclick = function (e) {
      if (e.target === modal) modal.classList.remove("open");
    };
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") modal.classList.remove("open");
    });

    document.body.appendChild(pill);
    document.body.appendChild(modal);
    createAntiOverlapController(pill);
  }

  var reactHelpers = createReactHelpers();
  window.EnglishCommon = {
    speak: speak,
    stopSpeech: stopSpeech,
    shuffle: shuffle,
    SpeakButton: reactHelpers.SpeakButton,
    TopBar: reactHelpers.TopBar,
    Footer: reactHelpers.Footer,
    mountGiftedChallenge: mountGiftedChallenge,
    GIFTED_BANK: GIFTED_BANK
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountGiftedChallenge);
  } else {
    mountGiftedChallenge();
  }
})();
