(function () {
  "use strict";
  if (window.__KYC_CHINESE_COMMON_LOADED__) return;
  window.__KYC_CHINESE_COMMON_LOADED__ = true;

  /* ---------------- Web Speech API (Cantonese zh-HK & Putonghua zh-CN) ---------------- */
  var voiceCache = { yue: null, cmn: null };

  function pickChineseVoice(dialect) {
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || !window.speechSynthesis.getVoices) {
        return null;
      }
      var voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      var rules = dialect === "cmn"
        ? [
            function (v) { return /^zh-CN$/i.test(v.lang) && /Xiaoxiao|Yunxi|Google 普通话|Ting-?Ting|Huihui/i.test(v.name); },
            function (v) { return /^zh-CN$/i.test(v.lang); },
            function (v) { return /^zh-TW$/i.test(v.lang); },
            function (v) { return /^zh/i.test(v.lang); }
          ]
        : [
            function (v) { return /^(zh-HK|yue)/i.test(v.lang) && /HiuGaai|HiuMaan|WanLung|Sin-?Ji|Tracy|Danny|Google 粵語/i.test(v.name); },
            function (v) { return /^(zh-HK|yue)/i.test(v.lang); },
            function (v) { return /^zh-TW$/i.test(v.lang); },
            function (v) { return /^zh/i.test(v.lang); }
          ];
      for (var i = 0; i < rules.length; i++) {
        var found = voices.find(rules[i]);
        if (found) return found;
      }
    } catch (_e) {}
    return null;
  }

  try {
    if (typeof window !== "undefined" && window.speechSynthesis && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () {
        voiceCache.yue = pickChineseVoice("yue");
        voiceCache.cmn = pickChineseVoice("cmn");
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
    var dialect = opts.dialect === "cmn" ? "cmn" : "yue";
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        return false;
      }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = dialect === "cmn" ? "zh-CN" : "zh-HK";
      u.rate = typeof opts.rate === "number" ? opts.rate : (opts.slow ? 0.76 : 0.94);
      u.pitch = typeof opts.pitch === "number" ? opts.pitch : 1.0;
      var v = voiceCache[dialect] || pickChineseVoice(dialect);
      if (v) {
        voiceCache[dialect] = v;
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
      var dialect = props.dialect === "cmn" ? "cmn" : "yue";
      var slow = Boolean(props.slow);
      var label = props.label;
      var cls = props.className ||
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 active:scale-95 text-amber-900 text-xs sm:text-sm font-bold transition shadow-sm border border-amber-200 cursor-pointer";
      return h(
        "button",
        {
          type: "button",
          "aria-label": "朗讀：" + text,
          title: (dialect === "cmn" ? "普通話" : "粵語") + (slow ? "慢速朗讀" : "朗讀"),
          className: cls,
          onClick: function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            speak(text, { dialect: dialect, slow: slow });
          }
        },
        h("span", { "aria-hidden": "true" }, slow ? "🐢" : (dialect === "cmn" ? "🗣️" : "🔊")),
        label ? h("span", null, label) : null
      );
    }

    var GRADE_THEMES = {
      P1: "from-amber-500 to-orange-500",
      P2: "from-orange-500 to-rose-500",
      P3: "from-rose-500 to-pink-600",
      P4: "from-red-500 to-amber-600",
      P5: "from-fuchsia-600 to-rose-600",
      P6: "from-amber-600 to-red-700"
    };
    var GRADE_ZH = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "小學中文";
      var subtitle = props.subtitle || "";
      var strand = props.strand || "";
      var dialect = props.dialect === "cmn" ? "cmn" : "yue";
      var onToggleDialect = props.onToggleDialect;
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var showHint = props.showHint !== undefined ? Boolean(props.showHint) : true;
      var onToggleHint = props.onToggleHint;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../index.html";
      var grad = GRADE_THEMES[grade] || "from-amber-500 to-orange-500";
      var gZh = GRADE_ZH[grade] || grade;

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
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-amber-700 border border-amber-200/80 shadow-sm transition"
              },
              "← ",
              gZh + "中文"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-orange-700 border border-slate-200/80 transition"
              },
              "小學中文總覽"
            )
          ),
          h(
            "div",
            { className: "flex flex-wrap items-center gap-2" },
            typeof onToggleDialect === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleDialect,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (dialect === "cmn"
                        ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                        : "bg-amber-100 text-amber-900 border-amber-300 shadow-sm")
                  },
                  dialect === "cmn" ? "🗣️ 普通話朗讀" : "🔊 粵語朗讀"
                )
              : null,
            typeof onToggleSlow === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleSlow,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (slowAudio
                        ? "bg-emerald-100 text-emerald-900 border-emerald-300 shadow-sm"
                        : "bg-white/90 text-slate-600 border-slate-200 hover:bg-slate-50")
                  },
                  slowAudio ? "🐢 慢讀：開" : "⚡ 正常語速"
                )
              : null,
            typeof onToggleHint === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleHint,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (showHint
                        ? "bg-orange-600 text-white border-orange-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showHint ? "💡 粵拼／提示：開" : "💡 粵拼／提示：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/92 backdrop-blur-md border border-amber-100 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                gZh + " · 香港小學中文"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            subtitle
              ? h("p", { className: "text-sm sm:text-base font-medium text-amber-800/90 mt-0.5" }, subtitle)
              : null
          ),
          h(SpeakButton, {
            text: title + (subtitle ? "。" + subtitle : ""),
            dialect: dialect,
            slow: slowAudio,
            label: "朗讀課題",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-amber-200/60" },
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
          "© 2025 Education Engineering Portfolio · 香港小學中國語文（繁體粵普） · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- 資優中文三階挑戰題庫 (P1–P6，嚴格香港繁體與中大粵音審音) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "第一階 · 筆順與字形",
        q: "按照香港小學筆順規則，寫「十」字時應該怎樣下筆？",
        options: ["先橫後豎", "先豎後橫", "從下到上", "從右到左"],
        ans: 0,
        tip: "「十」字遵循「先橫後豎」規則：先寫橫畫，再寫豎畫。"
      },
      {
        tier: "第二階 · 量詞與書面語",
        q: "下列哪一句正確使用了香港規範書面語及量詞？",
        options: ["一隻可愛的小貓在草地上吃魚。", "一隻可愛的小貓喺草地上食魚。", "一條可愛的小貓在草地上吃魚。", "一個可愛的小貓在草地上吃魚。"],
        ans: 0,
        tip: "書面語應寫「在」「吃」（非口語「喺」「食」），貓的正確量詞為「隻」。"
      },
      {
        tier: "第三階 · 資優字詞辨析",
        q: "「小狗搖著尾巴，____ 非常高興。」橫線上應填哪個代詞？",
        options: ["牠", "他", "她", "它"],
        ans: 0,
        tip: "香港繁體中文規範中，指稱動物用「牠」，指稱無生命物件用「它」。"
      }
    ],
    P2: [
      {
        tier: "第一階 · 「的、地、得」辨析",
        q: "選出「的、地、得」完全正確的句子：",
        options: ["雪白的小兔快樂地跳，跳得真高！", "雪白地小兔快樂的跳，跳得真高！", "雪白的小兔快樂得跳，跳地真高！", "雪白的的小兔快樂地跳，跳的真高！"],
        ans: 0,
        tip: "「的」後接名詞（雪白的小兔）、「地」後接動詞（快樂地跳）、「得」置於動詞後補充程度（跳得真高）。"
      },
      {
        tier: "第二階 · 漢字構字",
        q: "「人靠在樹旁休息」組成的會意字是哪一個？",
        options: ["休", "林", "本", "明"],
        ans: 0,
        tip: "「休」由「亻」（人）與「木」（樹）合體會意，表示人在樹蔭下歇息。"
      },
      {
        tier: "第三階 · 資優標點診斷",
        q: "下列哪一句對話標點完全符合香港繁體規範？",
        options: ["媽媽笑著說：「我們去公園散步吧！」", "媽媽笑著說，「我們去公園散步吧！」", "媽媽笑著說：『我們去公園散步吧！』", "媽媽笑著說：「我們去公園散步吧」！"],
        ans: 0,
        tip: "說話人在前用冒號「：」，單層引號用全形直角引號「」，句末感嘆號放在引號內。"
      }
    ],
    P3: [
      {
        tier: "第一階 · 粵音正讀與易混詞",
        q: "「我們要仔細 ____ 真假新聞。」橫線上應填哪一個詞語？",
        options: ["分辨", "分辯", "分辦", "紛辨"],
        ans: 0,
        tip: "「分辨」指辨別區分真偽；「分辯」指為自己解釋辯白，兩者皆為正字但意義不同！"
      },
      {
        tier: "第二階 · 假比喻識破",
        q: "下列哪一句真正運用了「比喻」修辭手法？",
        options: ["彎彎的月亮像一艘金黃色的小船。", "天色變暗，好像快要下雨了。", "小華長得很像他的爸爸。", "我好像在哪裏見過這位老師。"],
        ans: 0,
        tip: "比喻必須包含兩種不同類別的事物（月亮 vs 小船）；猜測或同類相似並非比喻。"
      },
      {
        tier: "第三階 · 港式語病修正",
        q: "將粵語「你食咗飯先去做功課」改寫為最地道的書面語：",
        options: ["你吃了飯才去做功課。", "你吃了飯先去做功課。", "你食了飯才去做功課。", "你先吃了飯才先去做功課。"],
        ans: 0,
        tip: "粵語中置於動詞後的「先」，轉成規範書面語應改為「才」（或將「先」置於前一動作前）。"
      }
    ],
    P4: [
      {
        tier: "第一階 · 中大粵音審音",
        q: "成語「濫竽充數」中，「竽」字的香港標準粵拼讀音是甚麼？",
        options: ["jyu4（音同「魚」）", "jyu1（音同「於」）", "wu1（音同「烏」）", "jyu6（音同「預」）"],
        ans: 0,
        tip: "據香港中文大學《粵語審音配詞字庫》，「竽」正讀 jyu4（陽平，音同「魚」），指古代簧管樂器。"
      },
      {
        tier: "第二階 · 說明方法辨析",
        q: "「港珠澳大橋全長約 55 公里，相當於繞香港標準運動場跑道近 138 圈。」主要運用了哪兩種說明方法？",
        options: ["列數字、作比較", "舉例子、下定義", "分類別、引用", "列數字、擬人"],
        ans: 0,
        tip: "「55 公里」「138 圈」屬列數字，並以熟悉的跑道作比較，令長度更具體可感。"
      },
      {
        tier: "第三階 · 資優病句診所",
        q: "找出以下病句的病因：「通過這次馬鞍山生態考察，使我學會珍惜大自然。」",
        options: ["缺少主語（濫用「通過……使……」）", "詞序顛倒", "前後矛盾", "關聯詞配對錯誤"],
        ans: 0,
        tip: "「通過……」和「使……」同用令整句失去主語，刪去「通過」或「使」即可修正。"
      }
    ],
    P5: [
      {
        tier: "第一階 · 文言古今異義",
        q: "「兒童急走追黃蝶」中，「走」字的古義是甚麼？",
        options: ["跑、奔跑", "慢慢步行", "離開香港", "跳躍"],
        ans: 0,
        tip: "古漢語中「走」解作「跑」，「行」才解作步行；正如「走馬看花」「奔走相告」。"
      },
      {
        tier: "第二階 · 謙敬辭規範",
        q: "寫正式信函邀請長輩給予寶貴意見時，哪一組謙敬語最得體？",
        options: ["「敬請賜教」與「謹陳拙見」", "「敬請拙見」與「謹陳賜教」", "「請令尊看家父的意見」", "「感謝你惠顧我的意見」"],
        ans: 0,
        tip: "「賜教」是敬辭（用於對方），「拙見」是謙辭（用於自己），切忌顛倒。"
      },
      {
        tier: "第三階 · 說明文語言準確性",
        q: "「這座古蹟目前估計約有二百多年歷史。」句中的「目前」和「約」能否刪去？",
        options: ["不能，因為它們體現說明文語言的嚴謹與準確性", "可以，刪去後句子更簡潔流暢", "可以，「約」字令文章顯得不確定", "只需保留「目前」，刪去「約」字"],
        ans: 0,
        tip: "限制時間範圍（「目前」）與概數（「約」）避免說得過於絕對，是科普說明文嚴謹性的核心考點。"
      }
    ],
    P6: [
      {
        tier: "第一階 · 文言名篇精析",
        q: "《兩小兒辯日》中「孰為汝多知乎？」的「知」字通哪一個字，作何解釋？",
        options: ["通「智」，解作智慧、聰明", "解作知道、曉得", "通「之」，代詞", "解作朋友、知己"],
        ans: 0,
        tip: "此處「知」為通假字，通「智」（智慧）；全句反問「誰說你很有智慧呢？」"
      },
      {
        tier: "第二階 · 粵音正讀與高階成語",
        q: "「璀璨」的「璀」字正讀為何？又「處心積慮」的感情色彩屬哪一類？",
        options: ["ceoi2（陰上，音同「取」）；貶義詞", "ceoi1（陰平，音同「吹」）；褒義詞", "ceoi2（陰上）；褒義詞", "ceoi3（陰去）；中性詞"],
        ans: 0,
        tip: "「璀」正讀 ceoi2；「處心積慮」指千方百計謀劃（多含壞意），屬貶義詞，不可誤用於表揚努力讀書。"
      },
      {
        tier: "第三階 · 呈分試公函格式",
        q: "撰寫正式公函致香港某環保機構總幹事，如開首已用「敬啟者：」，收信人稱謂應置於何處？",
        options: ["結尾署名日期之後，以「此致」引出收信人名稱，不可首尾重複", "同時寫在信紙開頭與結尾", "寫在信封上即可，正文完全不寫", "寫在祝頌語之前"],
        ans: 0,
        tip: "香港實用文公函規範：若開首寫「敬啟者：」，則於文末「此致」下另行頂格寫受文者，切忌開首與結尾重複寫收信人。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/PrimaryChinese\/(P[1-6])\/\d+_/i);
    return m ? m[1].toUpperCase() : null;
  }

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
        if (el.closest && el.closest("#kyc-zh-modal")) continue;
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
      var candidates = ["bottom-left", "bottom-right", "top-left", "bottom-center"];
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
          if (area > 0) score += area * (obstacles[j].isHeading ? 4 : 1);
        }
        if (score === 0) return;
        if (score < bestScore) { bestScore = score; bestDock = name; }
      }
      applyDock(bestDock);
    }
    var timer = null;
    function schedule() { if (timer) clearTimeout(timer); timer = setTimeout(reposition, 80); }
    setTimeout(reposition, 120);
    setTimeout(reposition, 320);
    setTimeout(reposition, 650);
    setTimeout(reposition, 1300);
    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);
    try {
      if (typeof MutationObserver !== "undefined" && document.body) {
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var tgt = muts[i].target;
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-zh-pill") || tgt.closest("#kyc-zh-modal")))) continue;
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
    if (document.getElementById("kyc-zh-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};
    var gZh = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" }[grade] || grade;

    var style = document.createElement("style");
    style.textContent =
      "#kyc-zh-pill{position:fixed;bottom:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#ea580c,#dc2626);color:#fff;font:700 12px/1.2 'Noto Sans TC','Nunito',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(234,88,12,.32);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-zh-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(234,88,12,.42);}" +
      "#kyc-zh-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-zh-modal.open{display:flex;}" +
      ".kyc-zh-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Noto Sans TC','Nunito',system-ui,sans-serif;}" +
      ".kyc-zh-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#fffbeb;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-zh-opt:hover{border-color:#ea580c;background:#ffedd5;}" +
      ".kyc-zh-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-zh-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-zh-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "🏮 資優中文 " + gZh + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-zh-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-zh-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #fed7aa;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#ea580c;letter-spacing:.08em;'>香港小學資優語文 · " + gZh + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優中文三階挑戰</div>";
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "✕ 關閉";
      closeBtn.style.cssText = "padding:6px 12px;border-radius:9999px;background:#f1f5f9;border:1px solid #cbd5e1;font-weight:700;font-size:12px;cursor:pointer;color:#334155;";
      closeBtn.onclick = function () { modal.classList.remove("open"); };
      header.appendChild(titleBox);
      header.appendChild(closeBtn);
      card.appendChild(header);

      items.forEach(function (item, idx) {
        var box = document.createElement("div");
        box.style.cssText = "border:1px solid #fed7aa;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#ffedd5;color:#c2410c;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 粵語朗讀";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#fef3c7;color:#92400e;border:none;cursor:pointer;";
        audioBtn.onclick = function () { speak(item.q, { dialect: "yue" }); };
        topRow.appendChild(badge);
        topRow.appendChild(audioBtn);
        box.appendChild(topRow);

        var qEl = document.createElement("div");
        qEl.style.cssText = "font-size:15px;font-weight:800;color:#0f172a;margin-bottom:8px;line-height:1.5;";
        qEl.textContent = (idx + 1) + ". " + item.q;
        box.appendChild(qEl);

        var fb = document.createElement("div");
        fb.style.cssText = "display:none;margin-top:10px;padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.6;";

        var opts = shuffle(item.options.map(function (txt, oi) { return { txt: txt, isAns: oi === item.ans }; }));
        opts.forEach(function (opt) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "kyc-zh-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-zh-opt");
            for (var s = 0; s < siblings.length; s++) siblings[s].classList.remove("ok", "bad");
            if (opt.isAns) {
              btn.classList.add("ok");
              solved[idx] = true;
              updatePillText();
              fb.style.display = "block";
              fb.style.background = "#ecfdf5";
              fb.style.color = "#065f46";
              fb.innerHTML = "<strong>✓ 答對了！</strong>" + item.tip;
            } else {
              btn.classList.add("bad");
              fb.style.display = "block";
              fb.style.background = "#fef2f2";
              fb.style.color = "#991b1b";
              fb.innerHTML = "<strong>✗ 再想一想！</strong>" + item.tip;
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
    modal.onclick = function (e) { if (e.target === modal) modal.classList.remove("open"); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") modal.classList.remove("open"); });

    document.body.appendChild(pill);
    document.body.appendChild(modal);
    createAntiOverlapController(pill);
  }

  var reactHelpers = createReactHelpers();
  window.ChineseCommon = {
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
