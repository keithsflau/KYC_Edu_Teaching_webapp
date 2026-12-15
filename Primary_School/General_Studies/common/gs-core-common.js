(function () {
  "use strict";
  if (window.__KYC_GS_CORE_COMMON_LOADED__) return;
  window.__KYC_GS_CORE_COMMON_LOADED__ = true;

  /* ---------------- Web Speech API (Hong Kong Cantonese zh-HK & British English en-GB) ---------------- */
  var voiceCache = { "zh-HK": null, "en-GB": null };

  function pickVoice(lang) {
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || !window.speechSynthesis.getVoices) {
        return null;
      }
      var voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      var rules = lang === "en-GB"
        ? [
            function (v) { return /^en-GB$/i.test(v.lang) && /Libby|Sonia|Ryan|Google UK English|Daniel|Serena/i.test(v.name); },
            function (v) { return /^en-GB$/i.test(v.lang); },
            function (v) { return /^en-(AU|IE|NZ)/i.test(v.lang); },
            function (v) { return /^en/i.test(v.lang); }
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
        voiceCache["zh-HK"] = pickVoice("zh-HK");
        voiceCache["en-GB"] = pickVoice("en-GB");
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
    var lang = opts.lang === "en-GB" ? "en-GB" : "zh-HK";
    try {
      if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        return false;
      }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = lang;
      u.rate = typeof opts.rate === "number" ? opts.rate : (opts.slow ? 0.76 : 0.94);
      u.pitch = typeof opts.pitch === "number" ? opts.pitch : 1.0;
      var v = voiceCache[lang] || pickVoice(lang);
      if (v) {
        voiceCache[lang] = v;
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
      var lang = props.lang === "en-GB" ? "en-GB" : "zh-HK";
      var slow = Boolean(props.slow);
      var label = props.label;
      var cls = props.className ||
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 active:scale-95 text-sky-900 text-xs sm:text-sm font-bold transition shadow-sm border border-sky-200 cursor-pointer";
      return h(
        "button",
        {
          type: "button",
          "aria-label": "朗讀：" + text,
          title: (lang === "en-GB" ? "英式英語" : "香港粵語") + (slow ? "慢速朗讀" : "朗讀"),
          className: cls,
          onClick: function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            speak(text, { lang: lang, slow: slow });
          }
        },
        h("span", { "aria-hidden": "true" }, slow ? "🐢" : (lang === "en-GB" ? "🇬🇧" : "🔊")),
        label ? h("span", null, label) : null
      );
    }

    var GRADE_THEMES = {
      P1: "from-sky-500 to-blue-600",
      P2: "from-cyan-500 to-sky-600",
      P3: "from-blue-600 to-indigo-600",
      P4: "from-sky-600 to-cyan-700",
      P5: "from-indigo-600 to-blue-700",
      P6: "from-blue-700 to-violet-700"
    };
    var GRADE_ZH = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "小學常識核心課";
      var subtitle = props.subtitle || "";
      var strand = props.strand || "";
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var showEn = props.showEn !== undefined ? Boolean(props.showEn) : true;
      var onToggleEn = props.onToggleEn;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../../index.html";
      var grad = GRADE_THEMES[grade] || "from-sky-500 to-blue-600";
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
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-sky-700 border border-sky-200/80 shadow-sm transition"
              },
              "← ",
              gZh + "常識核心課"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-indigo-700 border border-slate-200/80 transition"
              },
              "小學常識總覽"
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
                  slowAudio ? "🐢 慢讀：開" : "⚡ 正常語速"
                )
              : null,
            typeof onToggleEn === "function"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: onToggleEn,
                    className:
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
                      (showEn
                        ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showEn ? "🔬 中英科學詞彙：開" : "🔬 中英科學詞彙：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/92 backdrop-blur-md border border-sky-100 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                gZh + " · 香港小學常識核心課"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            subtitle
              ? h("p", { className: "text-sm sm:text-base font-medium text-sky-800/90 mt-0.5" }, subtitle)
              : null
          ),
          h(SpeakButton, {
            text: title + (subtitle ? "。" + subtitle : ""),
            lang: "zh-HK",
            slow: slowAudio,
            label: "粵語朗讀",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-sky-200/60" },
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
          "© 2025 Education Engineering Portfolio · 香港小學常識科三頁式核心課 · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- 資優常識科學三階探究題庫 (P1–P6，嚴謹香港科學及天文台標準) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "第一階 · 天文台暴雨信號",
        q: "香港天文台發出「黃色暴雨警告信號」時，表示香港廣泛地區每小時雨量已錄得或預料會超過多少毫米？",
        options: ["每小時 30 毫米", "每小時 50 毫米", "每小時 70 毫米", "每小時 10 毫米"],
        ans: 0,
        tip: "香港天文台暴雨警告標準：黃雨 > 30 mm/h、紅雨 > 50 mm/h、黑雨 > 70 mm/h。"
      },
      {
        tier: "第二階 · 磁鐵特性",
        q: "下列哪一件日常物品會被磁鐵吸引？",
        options: ["鐵製萬字夾", "鋁製汽水罐", "塑膠直尺", "木製鉛筆"],
        ans: 0,
        tip: "磁鐵能吸引含鐵、鈷、鎳等磁性金屬的物件，但不能吸引鋁、銅、塑膠或木頭。"
      },
      {
        tier: "第三階 · 資優科學觀察",
        q: "植物與機器小狗相比，下列哪一項是證明「植物屬於生物」的關鍵特徵？",
        options: ["植物能生長、繁殖並對陽光和水作出反應", "植物放在花盆裡不會移動", "機器小狗裝上電池會發聲", "植物和機器都是綠色的"],
        ans: 0,
        tip: "生物具備生長、營養、呼吸、排泄、繁殖和對刺激作出反應等生命特徵。"
      }
    ],
    P2: [
      {
        tier: "第一階 · 光與影子",
        q: "手電筒照向一塊不透明積木時，如果想令牆壁上的影子變大，應該怎樣移動積木？",
        options: ["將積木移近光源（手電筒）", "將積木移近牆壁並遠離光源", "關掉手電筒", "把積木換成完全透明的玻璃片"],
        ans: 0,
        tip: "光沿直線傳播：物體越接近點光源，擋住的光線張角越大，投影出來的影子就越大。"
      },
      {
        tier: "第二階 · 磁極規律",
        q: "把兩支條形磁鐵的北極（N 極）互相靠近，會出現甚麼現象？",
        options: ["互相排斥（同極相斥）", "互相吸引", "磁力立刻消失", "兩支磁鐵同時變成南極"],
        ans: 0,
        tip: "磁鐵遵循「同極相斥、異極相吸」規律：N 與 N、S 與 S 相斥；N 與 S 相吸。"
      },
      {
        tier: "第三階 · 公平測試",
        q: "小晴想測試「水溫是否會影響砂糖溶解快慢」，進行公平測試時，哪一項是唯一應改變的因素？",
        options: ["水的溫度（例如冷水 vs 暖水），水量、糖量及攪拌速度保持不變", "同時改變水溫、糖的份量及杯子大小", "一邊攪拌一邊不攪拌", "分別用方糖和幼鹽來比較"],
        ans: 0,
        tip: "公平測試（Fair Test）每次只改變一個「自變項」（水溫），其餘變項均需嚴格保持一致。"
      }
    ],
    P3: [
      {
        tier: "第一階 · 水的三態變化",
        q: "從雪櫃取出凍飲放在桌面上，不久罐身外壁出現很多小水珠，這個現象稱為甚麼？",
        options: ["凝結（空氣中的水蒸氣遇冷液化成小水滴）", "蒸發", "沸騰", "融化"],
        ans: 0,
        tip: "周圍空氣中看不見的水蒸氣接觸冰冷罐壁時散失熱能，凝結（Condensation）成為液態水珠。"
      },
      {
        tier: "第二階 · 動物分類",
        q: "蝙蝠有翅膀能飛行、鯨魚在海中游泳，兩者分別屬於哪一類脊椎動物？",
        options: ["兩者皆屬於哺乳動物（胎生、用肺呼吸並以乳汁哺育幼崽）", "蝙蝠是鳥類，鯨魚是魚類", "蝙蝠是昆蟲，鯨魚是兩棲類", "兩者都是爬蟲類"],
        ans: 0,
        tip: "判斷動物分類須依據身體結構、呼吸與繁殖特徵，而非單憑棲息地或能否飛行。"
      },
      {
        tier: "第三階 · 聲音與振動",
        q: "拉緊橡皮筋撥動時音調較高，放鬆橡皮筋撥動時音調較低，科學原因是甚麼？",
        options: ["拉緊時橡皮筋振動頻率較快，因此發出較高音調", "拉緊時橡皮筋停止振動", "放鬆時振動頻率更快", "聲音高矮只與空氣溫度有關"],
        ans: 0,
        tip: "振動頻率（每秒振動次數）決定音調高低：振動越快音調越高，振幅越大則音量越響。"
      }
    ],
    P4: [
      {
        tier: "第一階 · 香港家居用電安全",
        q: "香港標準家居供電電壓及三腳插頭上最長的一腳（E 腳）分別是甚麼？",
        options: ["220 伏特（V）；水線／地線（Earth），負責故障時導走漏電並開啟插座保護門", "110 伏特；火線", "220 伏特；純屬裝飾沒有功能", "12 伏特；中線"],
        ans: 0,
        tip: "香港採用 BS 1363 220V 三腳安全插頭，內置保險絲（Fuse），最長的地線腳（E）先接通以打開保護活門並防觸電。"
      },
      {
        tier: "第二階 · 閉合電路與串並聯",
        q: "一個簡單電路接上電池、電線與正常小燈泡，但燈泡不亮，最常見的科學原因是甚麼？",
        options: ["電路出現斷路（開關未閉合或導線未接妥電池正負極及燈泡兩接觸點）", "電池電量一定太多", "銅線不能導電", "燈泡只能接交流電"],
        ans: 0,
        tip: "電流必須沿著由導電材料組成的「閉合迴路」（Closed Circuit）從電源一端經用電器返回另一端，燈泡才會發光。"
      },
      {
        tier: "第三階 · 熱的傳遞",
        q: "太陽發出的熱能穿越近乎真空的太空到達地球，主要透過哪一種傳熱方式？",
        options: ["熱輻射（Radiation）", "熱傳導（Conduction）", "熱對流（Convection）", "風力吹送"],
        ans: 0,
        tip: "傳導與對流都需要介質（固體或流體），只有熱輻射不需介質，能在真空中以電磁波形式傳播。"
      }
    ],
    P5: [
      {
        tier: "第一階 · 空氣成分與呼吸",
        q: "地球乾燥空氣中，佔比最高的兩種氣體大約比例是多少？",
        options: ["氮氣約佔 78%，氧氣約佔 21%（二氧化碳約佔 0.04%）", "氧氣約佔 78%，二氧化碳約佔 21%", "二氧化碳佔 50%，氧氣佔 50%", "水蒸氣佔 80%，氮氣佔 20%"],
        ans: 0,
        tip: "大氣成分約為 78% 氮氣（N₂）、21% 氧氣（O₂）、約 0.93% 氬氣及約 0.04% 二氧化碳（CO₂）。"
      },
      {
        tier: "第二階 · 碳足跡與固碳估算",
        q: "環境科學常以一棵成熟大樹每年約吸收 21 公斤二氧化碳作估算。若某項活動排放 420 公斤二氧化碳，約需多少棵成熟大樹吸收一年？",
        options: ["約 20 棵樹（420 ÷ 21 = 20）", "約 2 棵樹", "約 200 棵樹", "約 42 棵樹"],
        ans: 0,
        tip: "420 kg ÷ 21 kg/棵 = 20 棵成熟樹木一年的固碳量，因此源頭減碳與植樹同樣重要！"
      },
      {
        tier: "第三階 · 槓桿三類辨析",
        q: "夾取熱食物的長夾（或前臂舉物）中，施力點位於支點與抗力點之間，這屬於哪一類槓桿？",
        options: ["第三類槓桿（費力但省距離，動作靈活精準）", "第一類槓桿（支點在中間）", "第二類槓桿（抗力點在中間）", "完全不屬於槓桿"],
        ans: 0,
        tip: "槓桿口訣「一支、二抗、三施」：支點在中為第一類（剪刀）、抗力在中為第二類（開瓶器）、施力在中為第三類（鑷子／食物夾）。"
      }
    ],
    P6: [
      {
        tier: "第一階 · 日食與月食幾何",
        q: "發生「日食」（Solar Eclipse）時，太陽、地球和月球三者的直線排列順序與農曆日期分別是甚麼？",
        options: ["太陽 — 月球 — 地球（月球在中間遮擋陽光），發生於農曆初一（朔）", "太陽 — 地球 — 月球，發生於農曆十五（望）", "地球 — 太陽 — 月球，任何日子均可", "月球 — 太陽 — 地球，農曆初八"],
        ans: 0,
        tip: "日食發生在朔（初一），「日—月—地」連成一線；月食發生在望（十五），「日—地—月」連成一線。"
      },
      {
        tier: "第二階 · 滑輪與機械效益",
        q: "不計摩擦力與滑輪自重時，使用一個理想「動滑輪」垂直提起 60 牛頓的重物，手部拉繩只需施力多少牛頓？拉繩距離有何變化？",
        options: ["施力 30 牛頓（省一半力），但拉繩距離須為物體上升高度的 2 倍", "施力 60 牛頓，拉繩距離不變", "施力 15 牛頓，同時省距離", "施力 120 牛頓"],
        ans: 0,
        tip: "根據功的原理（能量守恆），理想動滑輪由兩股繩子分擔重力，省力一半但費距兩倍，不會憑空減少總功。"
      },
      {
        tier: "第三階 · 酸鹼與紅椰菜汁",
        q: "利用天然紫椰菜（紅椰菜）汁作酸鹼指示劑，分別滴入白醋（酸性）和梳打粉水（鹼性）時，顏色會呈現甚麼變化？",
        options: ["遇白醋（酸性）呈粉紅／紅色；遇梳打粉水（鹼性）呈藍綠／綠色", "遇酸和鹼都維持深紫色不變", "遇酸變藍綠色，遇鹼變粉紅色", "遇酸立刻變成純黑色"],
        ans: 0,
        tip: "紅椰菜含天然花青素：在酸性中轉紅／粉紅，中性呈紫，弱鹼呈藍綠，強鹼甚至偏黃。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/General_Studies\/Core\/(P[1-6])\/\d+_/i);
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
        if (el.closest && el.closest("#kyc-gscore-modal")) continue;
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
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-gscore-pill") || tgt.closest("#kyc-gscore-modal")))) continue;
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
    if (document.getElementById("kyc-gscore-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};
    var gZh = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" }[grade] || grade;

    var style = document.createElement("style");
    style.textContent =
      "#kyc-gscore-pill{position:fixed;bottom:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#0284c7,#4f46e5);color:#fff;font:700 12px/1.2 'Noto Sans TC','Nunito',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(2,132,199,.32);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-gscore-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(2,132,199,.42);}" +
      "#kyc-gscore-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-gscore-modal.open{display:flex;}" +
      ".kyc-gscore-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Noto Sans TC','Nunito',system-ui,sans-serif;}" +
      ".kyc-gscore-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#f0f9ff;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-gscore-opt:hover{border-color:#0284c7;background:#e0f2fe;}" +
      ".kyc-gscore-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-gscore-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-gscore-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "🔬 資優常識 " + gZh + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-gscore-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-gscore-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #bae6fd;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#0284c7;letter-spacing:.08em;'>香港小學常識科核心探究 · " + gZh + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優科學與常識三階挑戰</div>";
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
        box.style.cssText = "border:1px solid #bae6fd;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#e0f2fe;color:#0369a1;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 粵語朗讀";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#dbeafe;color:#1e40af;border:none;cursor:pointer;";
        audioBtn.onclick = function () { speak(item.q, { lang: "zh-HK" }); };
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
          btn.className = "kyc-gscore-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-gscore-opt");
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
  window.GSCoreCommon = {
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
