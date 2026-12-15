(function () {
  "use strict";
  if (window.__KYC_HUMANITIES_COMMON_LOADED__) return;
  window.__KYC_HUMANITIES_COMMON_LOADED__ = true;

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
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 hover:bg-emerald-200 active:scale-95 text-emerald-900 text-xs sm:text-sm font-bold transition shadow-sm border border-emerald-200 cursor-pointer";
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
      P1: "from-emerald-500 to-teal-500",
      P2: "from-teal-500 to-cyan-600",
      P3: "from-green-600 to-emerald-600",
      P4: "from-teal-600 to-sky-600",
      P5: "from-emerald-600 to-indigo-600",
      P6: "from-teal-700 to-emerald-700"
    };
    var GRADE_ZH = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "小學人文科";
      var subtitle = props.subtitle || "";
      var strand = props.strand || "";
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var showEn = props.showEn !== undefined ? Boolean(props.showEn) : true;
      var onToggleEn = props.onToggleEn;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../index.html";
      var grad = GRADE_THEMES[grade] || "from-emerald-500 to-teal-500";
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
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-emerald-700 border border-emerald-200/80 shadow-sm transition"
              },
              "← ",
              gZh + "人文科"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-teal-700 border border-slate-200/80 transition"
              },
              "小學人文科總覽"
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
                        ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showEn ? "🌐 中英詞彙：開" : "🌐 中英詞彙：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/92 backdrop-blur-md border border-emerald-100 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                gZh + " · 香港小學人文科"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            subtitle
              ? h("p", { className: "text-sm sm:text-base font-medium text-teal-800/90 mt-0.5" }, subtitle)
              : null
          ),
          h(SpeakButton, {
            text: title + (subtitle ? "。" + subtitle : ""),
            lang: "zh-HK",
            slow: slowAudio,
            label: "粵語朗讀",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-emerald-200/60" },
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
          "© 2025 Education Engineering Portfolio · 香港小學人文科（EDB 2025/26 六大範疇） · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- 資優人文三階探究題庫 (P1–P6，緊貼香港教育局 2025/26 小學人文科課程框架) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "第一階 · 環境與生活",
        q: "在香港的「藍廢紙、黃鋁罐、啡膠樽」三色回收箱中，乾淨的膠水樽應投入哪一種顏色？",
        options: ["啡色回收箱", "藍色回收箱", "黃色回收箱", "紅色垃圾箱"],
        ans: 0,
        tip: "香港三色分類回收口訣為「藍廢紙、黃鋁罐、啡膠樽」，膠樽應先倒清洗淨再放入啡色回收箱。"
      },
      {
        tier: "第二階 · 理財與經濟",
        q: "小美想買一雙防滑校鞋和一個限量版盲盒公仔，但零用錢只夠買一樣，她應該怎樣分辨？",
        options: ["校鞋屬於「需要」（Need），應優先購買；公仔屬於「想要」（Want）", "公仔屬於「需要」，應優先購買", "兩樣都是基本生存需要", "向同學借錢兩樣都買"],
        ans: 0,
        tip: "學會區分生活必需的「需要」與額外願望的「想要」，是小一理財教育的核心第一步。"
      },
      {
        tier: "第三階 · 國家與我",
        q: "在香港升國旗和奏唱國歌《義勇軍進行曲》時，小學生應保持怎樣的儀態？",
        options: ["肅立、面向國旗行注目禮，神情莊重並誠摯唱國歌", "可以一邊小聲聊天一邊看升旗", "把雙手插在衣袋裡隨意站立", "背向國旗繼續玩耍"],
        ans: 0,
        tip: "尊重國旗、區旗與國歌是公民禮儀；奏唱國歌時須肅立、莊重面向國旗行注目禮。"
      }
    ],
    P2: [
      {
        tier: "第一階 · 健康與生活",
        q: "根據香港衞生署衞生防護中心（CHP）指引，用梘液正確潔手最少應搓揉雙手多少秒？",
        options: ["最少 20 秒", "只需 3 秒沖水即可", "最少 5 秒", "完全不用梘液"],
        ans: 0,
        tip: "衞生防護中心指引指出，用梘液搓揉手掌、手背、指隙、指背、拇指、指尖及手腕最少 20 秒，才能有效清除病菌。"
      },
      {
        tier: "第二階 · 社會與公民",
        q: "乘搭港鐵時，車廂內的「關愛座」（Priority Seat）正確使用原則是甚麼？",
        options: ["任何人均可坐下，但見到長者、孕婦、傷健人士或抱嬰兒乘客時應主動讓座", "只有 65 歲以上人士才能坐，即使全車空置也不准坐", "只供買了頭等車票的乘客使用", "小朋友永遠不用讓座給有需要的人"],
        ans: 0,
        tip: "關愛座體現關愛共融文化：有空位時大家皆可使用，見到有需要人士便應主動禮讓。"
      },
      {
        tier: "第三階 · 世界與我",
        q: "地球上共有七大洲和四大洋，香港位於哪一個大洲？",
        options: ["亞洲（Asia）", "歐洲（Europe）", "非洲（Africa）", "大洋洲（Oceania）"],
        ans: 0,
        tip: "香港位於中國南部海岸，地處世界面積最大的「亞洲」，面向太平洋西岸的南海。"
      }
    ],
    P3: [
      {
        tier: "第一階 · 環境與生活",
        q: "香港劃分為 18 個行政區，馬鞍山屬於哪一個區？",
        options: ["沙田區", "大埔區", "西貢區", "北區"],
        ans: 0,
        tip: "馬鞍山位於新界沙田區東北部，毗鄰吐露港，是香港著名的海濱新市鎮社區。"
      },
      {
        tier: "第二階 · 國家與我",
        q: "「粵港澳大灣區（9+2）」包含廣東省 9 個城市，以及哪 2 個特別行政區？",
        options: ["香港特別行政區和澳門特別行政區", "香港和新加坡", "香港和深圳", "澳門和珠海"],
        ans: 0,
        tip: "粵港澳大灣區由香港、澳門兩個特別行政區，加上廣州、深圳、珠海、佛山、惠州、東莞、中山、江門、肇慶 9 市組成。"
      },
      {
        tier: "第三階 · 社會與公民",
        q: "在網上看到一張寫著「明天全港停課」的截圖，精明小公民應該怎樣查證？",
        options: ["先到香港教育局或天文台官方網站查核，未證實前絕不轉發", "立刻轉發給全班同學以免他們遲到", "只要截圖有很多人按讚就一定是真的", "加上自己的猜測再發到群組"],
        ans: 0,
        tip: "辨別資訊真偽要先查證權威官方來源（如教育局、香港天文台、政府新聞公報），切勿輕信或散播未經證實的傳言。"
      }
    ],
    P4: [
      {
        tier: "第一階 · 環境與生活",
        q: "香港現時約七至八成的食水來源，主要是透過輸水管道從哪一條河流引入？",
        options: ["東江（東江水）", "黃河", "長江", "珠江口鹹水"],
        ans: 0,
        tip: "自 1965 年起，香港透過東深供水工程引入廣東東江水，加上本地集水區雨水及海水沖廁系統，保障全港食水安全。"
      },
      {
        tier: "第二階 · 理財與經濟",
        q: "在香港購物遇上貨不對辦或不良營商手法，市民可向哪個法定機構尋求資訊、調停或投訴協助？",
        options: ["消費者委員會（消委會）及香港海關", "香港天文台", "漁農自然護理署", "香港郵政"],
        ans: 0,
        tip: "消費者委員會保障消費者權益並提供調停；涉及《商品說明條例》不良營商手法則由香港海關執法。"
      },
      {
        tier: "第三階 · 國家與我",
        q: "絲綢之路在漢代開通，促進了中國與西域及歐洲的貿易和文化交流。當年奉漢武帝之命出使西域的歷史人物是誰？",
        options: ["張騫", "鄭和", "岳飛", "屈原"],
        ans: 0,
        tip: "西漢張騫兩次出使西域，開闢了連接長安與中亞、歐洲的陸上絲綢之路；明代則是鄭和七下西洋開拓海上航線。"
      }
    ],
    P5: [
      {
        tier: "第一階 · 社會與公民",
        q: "根據《中華人民共和國憲法》和《香港特別行政區基本法》，兩者之間的法律關係是甚麼？",
        options: ["《憲法》是國家根本大法，是《基本法》的立法依據與效力來源，共同構成香港特區的憲制基礎", "《基本法》地位高於國家《憲法》", "《憲法》完全不適用於香港特別行政區", "兩者沒有任何法律關聯"],
        ans: 0,
        tip: "《憲法》第 31 條是設立特別行政區和制定《基本法》的憲制依據，「一國」是實行「兩制」的前提和基礎。"
      },
      {
        tier: "第二階 · 環境與生活",
        q: "香港特區政府在《香港氣候行動藍圖 2050》中，定下於哪一年前實現碳中和（零碳排放）的目標？",
        options: ["2050 年前", "2026 年前", "2100 年前", "沒有訂立任何年份"],
        ans: 0,
        tip: "香港定下於 2035 年前將碳排放量從 2005 年水平減半，並於 2050 年前實現碳中和，聚焦淨零發電、節能綠建、綠色運輸與全民減廢。"
      },
      {
        tier: "第三階 · 國家與我",
        q: "1941 年 12 月至 1945 年 8 月日軍佔領香港期間，歷史上常稱這段苦難歲月為甚麼時期？",
        options: ["三年零八個月", "十年浩劫", "百年開埠", "一國兩制時期"],
        ans: 0,
        tip: "香港由 1941 年 12 月 25 日淪陷至 1945 年 8 月日軍投降重光，歷時「三年零八個月」，期間東江縱隊港九獨立大隊展開英勇抗日。"
      }
    ],
    P6: [
      {
        tier: "第一階 · 社會與公民",
        q: "香港特別行政區享有獨立的司法權和終審權，全港最高審級的法院是哪一所？",
        options: ["香港特別行政區終審法院", "高等法院原訟法庭", "裁判法院", "小額錢債審裁處"],
        ans: 0,
        tip: "依據《基本法》第 82 條，香港特別行政區的終審權屬於香港特別行政區終審法院，體現法治與司法獨立。"
      },
      {
        tier: "第二階 · 世界與我",
        q: "聯合國於 2015 年通過《2030 年可持續發展議程》，合共提出多少項可持續發展目標（SDGs）？",
        options: ["17 項目標（如消除貧窮、氣候行動、優質教育等）", "5 項目標", "100 項目標", "只有 3 項經濟目標"],
        ans: 0,
        tip: "聯合國 17 項可持續發展目標（SDGs）涵蓋社會共融、經濟發展與環境保護三大支柱，呼籲全球公民攜手實踐。"
      },
      {
        tier: "第三階 · 理財與經濟",
        q: "在人工智能與數碼經濟時代，收到自稱「銀行職員」的來電要求提供一次性短訊驗證碼（OTP）以「保護戶口」，最正確做法是甚麼？",
        options: ["立即掛線，絕不透露密碼或 OTP，並自行致電銀行官方熱線或使用「防騙視伏器」核實", "因為對方說得出我的姓氏，所以馬上讀出驗證碼", "把驗證碼截圖傳送給對方核對", "點擊對方發來的短訊超連結登入網銀"],
        ans: 0,
        tip: "銀行絕不會索取客戶密碼或 OTP 一次性驗證碼；遇可疑訊息可用香港警務處「防騙視伏器」（Scameter）查證或致電 18222 防騙易熱線。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/Humanities\/(P[1-6])\/\d+_/i);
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
        if (el.closest && el.closest("#kyc-hum-modal")) continue;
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
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-hum-pill") || tgt.closest("#kyc-hum-modal")))) continue;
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
    if (document.getElementById("kyc-hum-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};
    var gZh = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" }[grade] || grade;

    var style = document.createElement("style");
    style.textContent =
      "#kyc-hum-pill{position:fixed;bottom:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;font:700 12px/1.2 'Noto Sans TC','Nunito',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(5,150,105,.32);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-hum-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(5,150,105,.42);}" +
      "#kyc-hum-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-hum-modal.open{display:flex;}" +
      ".kyc-hum-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Noto Sans TC','Nunito',system-ui,sans-serif;}" +
      ".kyc-hum-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#ecfdf5;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-hum-opt:hover{border-color:#059669;background:#d1fae5;}" +
      ".kyc-hum-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-hum-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-hum-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "🌏 資優人文 " + gZh + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-hum-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-hum-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #a7f3d0;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#059669;letter-spacing:.08em;'>香港小學人文科（EDB 六大範疇） · " + gZh + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優人文三階探究挑戰</div>";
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
        box.style.cssText = "border:1px solid #a7f3d0;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#d1fae5;color:#065f46;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 粵語朗讀";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#ccfbf1;color:#115e59;border:none;cursor:pointer;";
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
          btn.className = "kyc-hum-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-hum-opt");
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
  window.HumanitiesCommon = {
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
