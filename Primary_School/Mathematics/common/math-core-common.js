(function () {
  "use strict";
  if (window.__KYC_MATH_CORE_COMMON_LOADED__) return;
  window.__KYC_MATH_CORE_COMMON_LOADED__ = true;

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
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-100 hover:bg-indigo-200 active:scale-95 text-indigo-900 text-xs sm:text-sm font-bold transition shadow-sm border border-indigo-200 cursor-pointer";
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
      P1: "from-indigo-500 to-violet-600",
      P2: "from-violet-500 to-purple-600",
      P3: "from-blue-600 to-indigo-600",
      P4: "from-indigo-600 to-fuchsia-600",
      P5: "from-purple-600 to-indigo-700",
      P6: "from-violet-700 to-blue-700"
    };
    var GRADE_ZH = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "小學數學核心課";
      var subtitle = props.subtitle || "";
      var strand = props.strand || "";
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var showEn = props.showEn !== undefined ? Boolean(props.showEn) : true;
      var onToggleEn = props.onToggleEn;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../../index.html";
      var grad = GRADE_THEMES[grade] || "from-indigo-500 to-violet-600";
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
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-indigo-700 border border-indigo-200/80 shadow-sm transition"
              },
              "← ",
              gZh + "數學核心課"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-violet-700 border border-slate-200/80 transition"
              },
              "小學數學總覽"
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
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showEn ? "📐 中英數學詞彙：開" : "📐 中英數學詞彙：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/92 backdrop-blur-md border border-indigo-100 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                gZh + " · 香港小學數學核心課"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800 border border-indigo-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            subtitle
              ? h("p", { className: "text-sm sm:text-base font-medium text-indigo-800/90 mt-0.5" }, subtitle)
              : null
          ),
          h(SpeakButton, {
            text: title + (subtitle ? "。" + subtitle : ""),
            lang: "zh-HK",
            slow: slowAudio,
            label: "粵語朗讀",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-indigo-200/60" },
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
          "© 2025 Education Engineering Portfolio · 香港小學數學科三頁式核心課（EDB 課程指引） · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- 資優奧數三階挑戰題庫 (P1–P6，100% 雙重驗算與香港教育局數學規範) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "第一階 · 湊十巧算",
        q: "運用「湊十法」計算 7 + 8 + 3，答案是多少？",
        options: ["18", "17", "16", "19"],
        ans: 0,
        tip: "先將 7 和 3 湊成 10，再加 8，10 + 8 = 18，又快又準！"
      },
      {
        tier: "第二階 · 排隊序數邏輯",
        q: "小美排隊買票，她的前面有 4 位同學，後面有 3 位同學，這條隊伍一共有多少位同學？",
        options: ["8 位", "7 位", "6 位", "9 位"],
        ans: 0,
        tip: "記得把小美自己也算進去：前面 4 位 + 小美 1 位 + 後面 3 位 = 8 位同學。"
      },
      {
        tier: "第三階 · 資優等量代換",
        q: "在平衡天平上，1 個蘋果重等於 2 個橙，1 個橙重等於 3 粒士多啤梨。那麼 1 個蘋果重等於多少粒士多啤梨？",
        options: ["6 粒", "5 粒", "4 粒", "9 粒"],
        ans: 0,
        tip: "1 個蘋果 = 2 個橙 = 3 + 3 = 6 粒士多啤梨。"
      }
    ],
    P2: [
      {
        tier: "第一階 · 隔位退位減法",
        q: "計算 502 − 168，正確答案是多少？",
        options: ["334", "344", "434", "336"],
        ans: 0,
        tip: "十位為 0 須向百位借 1 當 10，再借 1 給個位：12 − 8 = 4，9 − 6 = 3，4 − 1 = 3，得 334（驗算：334 + 168 = 502）。"
      },
      {
        tier: "第二階 · 有餘數除法鐵律",
        q: "在算式「□ ÷ 6 = 7 …… ★」中，餘數 ★ 最大可以是多少？",
        options: ["5", "6", "7", "4"],
        ans: 0,
        tip: "除法鐵律：餘數必定小於除數！除數是 6，所以餘數最大只能是 5（此時被除數 = 6 × 7 + 5 = 47）。"
      },
      {
        tier: "第三階 · 資優植樹間隔",
        q: "一條長 20 米的小路一旁，由起點到終點每隔 5 米種 1 棵樹（兩端都種），一共種了多少棵樹？",
        options: ["5 棵", "4 棵", "6 棵", "3 棵"],
        ans: 0,
        tip: "20 ÷ 5 = 4 個間隔；兩端都種樹時「棵數 = 間隔數 + 1」，故共種 4 + 1 = 5 棵。"
      }
    ],
    P3: [
      {
        tier: "第一階 · 24 小時報時制",
        q: "香港凌晨 12 時 30 分（12:30 a.m.）以「24 小時報時制」應該怎樣表示？",
        options: ["00:30", "12:30", "24:30", "13:30"],
        ans: 0,
        tip: "午夜零時開始新的一天，凌晨 12:30 a.m. 是 00:30；中午 12:30 p.m. 才是 12:30。"
      },
      {
        tier: "第二階 · 餘數進一法應用",
        q: "三年級有 38 名學生參加馬鞍山郊遊，每輛小巴最多載 8 人，最少需要租用多少輛小巴？",
        options: ["5 輛", "4 輛", "6 輛", "3 輛"],
        ans: 0,
        tip: "38 ÷ 8 = 4 …… 6，餘下的 6 名同學亦須乘車，故應用「進一法」：4 + 1 = 5 輛。"
      },
      {
        tier: "第三階 · 資優和差線段圖",
        q: "甲、乙兩數之和是 30，甲數比乙數大 6，甲數是多少？",
        options: ["18", "12", "15", "24"],
        ans: 0,
        tip: "和差公式：大數 = (和 + 差) ÷ 2 = (30 + 6) ÷ 2 = 18（驗算：乙 = 12，18 + 12 = 30，18 − 12 = 6）。"
      }
    ],
    P4: [
      {
        tier: "第一階 · 質數與軸對稱辨析",
        q: "下列哪一項香港小學數學幾何與數論敘述完全正確？",
        options: ["1 既不是質數也不是合成數；一般的平行四邊形有 0 條對稱軸", "1 是最小的質數；一般平行四邊形有 2 條對稱軸", "2 是合成數；長方形有 4 條對稱軸", "所有單數都是質數"],
        ans: 0,
        tip: "2 是最小的質數（亦是唯一的偶質數），1 既非質數亦非合成數；一般平行四邊形對摺無法完全重合，故對稱軸數目為 0。"
      },
      {
        tier: "第二階 · 面積單位換算",
        q: "1 平方米（1 m²）等於多少平方厘米（cm²）？",
        options: ["10,000 cm²", "100 cm²", "1,000 cm²", "1,000,000 cm²"],
        ans: 0,
        tip: "1 m = 100 cm，因此 1 m² = 100 cm × 100 cm = 10,000 cm²。"
      },
      {
        tier: "第三階 · 資優雞兔同籠",
        q: "籠中有雞和兔共 10 隻，數一數共有 28 隻腳，籠中有多少隻兔？",
        options: ["4 隻", "6 隻", "5 隻", "3 隻"],
        ans: 0,
        tip: "假設 10 隻全是雞，共有 20 隻腳，少了 28 − 20 = 8 隻腳；每把 1 隻雞換成兔增加 2 隻腳，所以兔 = 8 ÷ 2 = 4 隻（雞 6 隻：4×4 + 6×2 = 28）。"
      }
    ],
    P5: [
      {
        tier: "第一階 · 小數乘 10/100/1000",
        q: "計算 3.045 × 100，小數點應向哪邊移動幾位？答案是多少？",
        options: ["向右移動 2 位，答案是 304.5", "向左移動 2 位，答案是 0.03045", "向右移動 3 位，答案是 3045", "向右移動 1 位，答案是 30.45"],
        ans: 0,
        tip: "乘以 100 數值擴大 100 倍，小數點精準向右移動 2 位：3.045 → 304.5。"
      },
      {
        tier: "第二階 · 立體圖形與歐拉公式",
        q: "一個五角柱體有多少個頂、多少條稜和多少個面？",
        options: ["10 個頂、15 條稜、7 個面", "5 個頂、10 條稜、6 個面", "10 個頂、10 條稜、7 個面", "6 個頂、10 條稜、6 個面"],
        ans: 0,
        tip: "n 角柱體公式：頂 = 2n = 10、稜 = 3n = 15、面 = n + 2 = 7，完全符合歐拉公式 V − E + F = 10 − 15 + 7 = 2。"
      },
      {
        tier: "第三階 · 資優盈不足問題",
        q: "老師把糖果分給同學：每人分 5 粒則多 4 粒；每人分 6 粒則欠 3 粒。一共有多少位同學？",
        options: ["7 位", "8 位", "6 位", "9 位"],
        ans: 0,
        tip: "每人多分 1 粒，總共需要多 4 + 3 = 7 粒糖果，故有 7 ÷ (6 − 5) = 7 位同學（驗算：糖果 = 7×5+4 = 39 = 7×6−3）。"
      }
    ],
    P6: [
      {
        tier: "第一階 · 小數除 10/100/1000",
        q: "計算 45.6 ÷ 1000，正確答案是多少？",
        options: ["0.0456", "0.456", "0.00456", "4.56"],
        ans: 0,
        tip: "除以 1000 小數點精準向左移動 3 位並在前方補 0：45.6 → 4.56 → 0.456 → 0.0456。"
      },
      {
        tier: "第二階 · 半圓周界必考陷阱",
        q: "一個半徑為 7 cm 的半圓（取 π = 22/7），它的周界是多少 cm？",
        options: ["36 cm", "22 cm", "44 cm", "29 cm"],
        ans: 0,
        tip: "半圓周界 = 半圓弧長 + 直徑 = (22/7 × 7) + (7 × 2) = 22 + 14 = 36 cm，切勿漏加直徑！"
      },
      {
        tier: "第三階 · 資優馬鞍山比例尺",
        q: "一段實際長 1.5 公里的馬鞍山海濱長廊，在比例尺 1 : 10,000 的地圖上長度是多少厘米（cm）？",
        options: ["15 cm", "1.5 cm", "150 cm", "0.15 cm"],
        ans: 0,
        tip: "先統一單位：1.5 km = 1,500 m = 150,000 cm；地圖長度 = 150,000 ÷ 10,000 = 15 cm。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/Mathematics\/Core\/(P[1-6])\/\d+_/i);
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
        if (el.closest && el.closest("#kyc-mathcore-modal")) continue;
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
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-mathcore-pill") || tgt.closest("#kyc-mathcore-modal")))) continue;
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
    if (document.getElementById("kyc-mathcore-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};
    var gZh = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" }[grade] || grade;

    var style = document.createElement("style");
    style.textContent =
      "#kyc-mathcore-pill{position:fixed;bottom:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;font:700 12px/1.2 'Noto Sans TC','Nunito',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(79,70,229,.34);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-mathcore-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(79,70,229,.44);}" +
      "#kyc-mathcore-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-mathcore-modal.open{display:flex;}" +
      ".kyc-mathcore-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Noto Sans TC','Nunito',system-ui,sans-serif;}" +
      ".kyc-mathcore-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#eef2ff;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-mathcore-opt:hover{border-color:#4f46e5;background:#e0e7ff;}" +
      ".kyc-mathcore-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-mathcore-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-mathcore-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "📐 資優奧數 " + gZh + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-mathcore-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-mathcore-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #c7d2fe;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#4f46e5;letter-spacing:.08em;'>香港小學數學拔尖 · " + gZh + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優奧數三階挑戰</div>";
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
        box.style.cssText = "border:1px solid #c7d2fe;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#e0e7ff;color:#3730a3;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 粵語朗讀";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#ede9fe;color:#5b21b6;border:none;cursor:pointer;";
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
          btn.className = "kyc-mathcore-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-mathcore-opt");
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
  window.MathCoreCommon = {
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
