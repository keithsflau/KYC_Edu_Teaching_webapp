(function () {
  "use strict";
  if (window.__KYC_BIBLE_COMMON_LOADED__) return;
  window.__KYC_BIBLE_COMMON_LOADED__ = true;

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
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 active:scale-95 text-rose-900 text-xs sm:text-sm font-bold transition shadow-sm border border-rose-200 cursor-pointer";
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
      P1: "from-rose-500 to-amber-500",
      P2: "from-amber-500 to-rose-600",
      P3: "from-rose-600 to-pink-600",
      P4: "from-amber-600 to-orange-600",
      P5: "from-purple-600 to-rose-600",
      P6: "from-rose-700 to-amber-700"
    };
    var GRADE_ZH = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" };

    function TopBar(props) {
      var grade = props.grade || "P1";
      var title = props.title || "小學聖經科";
      var subtitle = props.subtitle || "";
      var strand = props.strand || "";
      var slowAudio = Boolean(props.slowAudio);
      var onToggleSlow = props.onToggleSlow;
      var showEn = props.showEn !== undefined ? Boolean(props.showEn) : true;
      var onToggleEn = props.onToggleEn;
      var backHref = props.backHref || "../index.html";
      var hubHref = props.hubHref || "../../index.html";
      var grad = GRADE_THEMES[grade] || "from-rose-500 to-amber-500";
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
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-700 border border-rose-200/80 shadow-sm transition"
              },
              "← ",
              gZh + "聖經科"
            ),
            h(
              "a",
              {
                href: hubHref,
                className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-amber-700 border border-slate-200/80 transition"
              },
              "小學聖經科總覽"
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
                        ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                        : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50")
                  },
                  showEn ? "🌐 中英經文：開" : "🌐 中英經文：關"
                )
              : null
          )
        ),
        h(
          "div",
          { className: "rounded-3xl bg-white/92 backdrop-blur-md border border-rose-100 shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2 mb-1.5" },
              h(
                "span",
                { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r " + grad },
                gZh + " · 香港小學聖經科"
              ),
              strand
                ? h(
                    "span",
                    { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200" },
                    strand
                  )
                : null
            ),
            h("h1", { className: "text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug" }, title),
            subtitle
              ? h("p", { className: "text-sm sm:text-base font-medium text-rose-800/90 mt-0.5" }, subtitle)
              : null
          ),
          h(SpeakButton, {
            text: title + (subtitle ? "。" + subtitle : ""),
            lang: "zh-HK",
            slow: slowAudio,
            label: "粵語朗讀",
            className: "self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white text-xs sm:text-sm font-bold shadow transition cursor-pointer"
          })
        )
      );
    }

    function Footer() {
      return h(
        "footer",
        { className: "w-full max-w-5xl mx-auto text-center py-6 px-4 mt-8 text-slate-500 text-xs sm:text-sm border-t border-rose-200/60" },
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
          "© 2025 Education Engineering Portfolio · 香港小學聖經科（和合本繁體・六大範疇） · Prepared by SF Lau"
        )
      );
    }

    return {
      SpeakButton: SpeakButton,
      TopBar: TopBar,
      Footer: Footer
    };
  }

  /* ---------------- 資優聖經三階智慧探究題庫 (P1–P6，和合本繁體・香港基督教小學聖經科課程) ---------------- */
  var GIFTED_BANK = {
    P1: [
      {
        tier: "第一階 · 舊約歷史與信心人物",
        q: "根據《創世記》第一章至第二章，上帝用多少日創造天地萬物，並在哪一日歇了祂一切創造的工而安息？",
        options: [
          "用六日創造萬物，並在第七日安息，賜福給第七日，定為聖日",
          "用三日創造萬物，第四日安息",
          "用十日創造萬物，沒有安息日",
          "用一日就創造全部萬物"
        ],
        ans: 0,
        tip: "《創世記》1:31–2:3 記載上帝六日創造天地萬物，看一切所造的都甚好，第七日歇了工並賜福定為聖日。"
      },
      {
        tier: "第二階 · 耶穌生平與救恩",
        q: "主耶穌在世上降生在哪一座城？當時馬利亞把初生的嬰孩耶穌放在哪裏？",
        options: [
          "降生在猶大的伯利恆，放在馬槽裏",
          "降生在羅馬皇宮，放在金床裏",
          "降生在埃及金字塔旁",
          "降生在巴比倫城中"
        ],
        ans: 0,
        tip: "《路加福音》2:4–7 記載約瑟和馬利亞上猶大的伯利恆，因客店裏沒有地方，便把嬰孩耶穌用布包起來，放在馬槽裏。"
      },
      {
        tier: "第三階 · 金句背誦與救恩",
        q: "著名金句《約翰福音》3章16節說：「上帝愛世人，甚至將祂的獨生子賜給他們，叫一切信祂的……」下半句是甚麼？",
        options: [
          "不致滅亡，反得永生",
          "必成為世上最富有的君王",
          "永遠不會遇到任何困難",
          "可以不用學習與工作"
        ],
        ans: 0,
        tip: "《約翰福音》3:16（和合本）是聖經核心福音金句：「上帝愛世人，甚至將祂的獨生子賜給他們，叫一切信祂的，不致滅亡，反得永生。」"
      }
    ],
    P2: [
      {
        tier: "第一階 · 舊約歷史與信心人物",
        q: "在《撒母耳記上》17章，年輕牧童大衛迎戰非利士巨人歌利亞時，他依靠的是甚麼並用了甚麼工具？",
        options: [
          "依靠萬軍之耶和華的名，手拿牧羊杖、甩石的機弦和從溪中挑選的五塊光滑石子",
          "穿上掃羅王最沉重的銅盔甲和長矛",
          "帶領一萬名戰車士兵衝鋒",
          "獨自建造高牆避開歌利亞"
        ],
        ans: 0,
        tip: "《撒母耳記上》17:40–45 記載大衛宣告：「我來攻擊你，是靠著萬軍之耶和華的名」，表現出對上帝堅定的信心。"
      },
      {
        tier: "第二階 · 神蹟、比喻與天國教導",
        q: "在主耶穌所講「好撒瑪利亞人的比喻」（《路加福音》10章）中，哪一位路人動了慈心，停下來為傷者裹傷並照料他？",
        options: [
          "那位撒瑪利亞人",
          "首先路過的祭司",
          "第二位經過的利未人",
          "搶劫的強盜"
        ],
        ans: 0,
        tip: "《路加福音》10:33–37 中，撒瑪利亞人跨越隔閡、主動憐憫傷者；主耶穌教導我們要「去照樣行」，以行動愛鄰舍。"
      },
      {
        tier: "第三階 · 初期教會與聖經書卷",
        q: "基督教《聖經》由舊約和新約兩大部分組成，整本《聖經》合共有多少卷書？",
        options: [
          "共 66 卷（舊約 39 卷、新約 27 卷）",
          "共 50 卷（舊約 25 卷、新約 25 卷）",
          "共 100 卷（舊約 60 卷、新約 40 卷）",
          "只有 4 卷福音書"
        ],
        ans: 0,
        tip: "記憶口訣：「舊約 3×9＝27（新約）」！舊約有 39 卷、新約有 27 卷，加起來正好是 66 卷。"
      }
    ],
    P3: [
      {
        tier: "第一階 · 舊約歷史與十誡",
        q: "根據《出埃及記》20章，上帝在西乃山頒布十誡，其中第五誡被《以弗所書》稱為第一條「帶應許的誡命」，其內容是甚麼？",
        options: [
          "當孝敬父母，使你的日子在耶和華你上帝所賜你的地上得以長久",
          "不可為自己雕刻偶像",
          "不可偷盜",
          "不可作假見證陷害人"
        ],
        ans: 0,
        tip: "《出埃及記》20:12 及《以弗所書》6:2–3 提醒小學生孝敬父母、聽從教導，是蒙上帝賜福的品格基礎。"
      },
      {
        tier: "第二階 · 神蹟、比喻與天國教導",
        q: "在主耶穌「撒種的比喻」（《馬太福音》13章）中，種子落在哪一種土地上才能成長並結出百倍、六十倍、三十倍的果實？",
        options: [
          "落在好土裏（象徵聽道明白、存誠實善良的心持守並結出生命果子）",
          "落在路旁被飛鳥吃掉",
          "落在土淺石頭地上很快枯乾",
          "落在荊棘裏被擠住"
        ],
        ans: 0,
        tip: "《馬太福音》13:8, 23 教導我們預備柔軟謙卑的「好土」心田，聆聽上帝的話語並在日常生活中行出來。"
      },
      {
        tier: "第三階 · 金句背誦與聖靈果子",
        q: "《加拉太書》5章22–23節記載「聖靈所結的果子」共有九種美德，以下哪一組完全正確？",
        options: [
          "仁愛、喜樂、和平、忍耐、恩慈、良善、信實、溫柔、節制",
          "驕傲、嫉妒、爭競、暴躁、貪心、懶惰、自私、說謊、炫耀",
          "金錢、名譽、權力、聰明、美貌、速度、力量、運氣、掌聲",
          "只有仁愛和喜樂兩種"
        ],
        ans: 0,
        tip: "聖靈所結的果子是一個整體（九味一果）：仁愛、喜樂、和平、忍耐、恩慈、良善、信實、溫柔、節制，缺一不可。"
      }
    ],
    P4: [
      {
        tier: "第一階 · 舊約歷史與信心人物",
        q: "在《列王紀上》3章，年輕的所羅門王登基後在基遍夢中蒙上帝應允所求，他沒有求長壽或財富，而是求了甚麼？",
        options: [
          "求賜給他智慧，可以判斷上帝的民，能辨別是非",
          "求賜給他世上最多的黃金和戰馬",
          "求上帝立刻消滅所有鄰國的君王",
          "求自己可以永遠不用處理國事"
        ],
        ans: 0,
        tip: "《列王紀上》3:9–13 記載所羅門求「辨別是非的智慧」，深得上帝喜悅，上帝不但賜他空前絕後的智慧，也把尊榮和富足賜給他。"
      },
      {
        tier: "第二階 · 耶穌生平與救恩",
        q: "《約翰福音》記錄了主耶穌七個「我是」（I AM）宣告，以下哪一句正是《約翰福音》14章6節主耶穌對門徒說的話？",
        options: [
          "我就是道路、真理、生命；若不藉著我，沒有人能到父那裏去",
          "我就是地上的君王，要建立軍事帝國",
          "我只是眾多先知中普通的一位",
          "你們要靠自己的功勞找到天國"
        ],
        ans: 0,
        tip: "《約翰福音》14:6 清楚揭示主耶穌是通往天父唯一的道路、永不改變的真理，以及賜人豐盛永恆的生命。"
      },
      {
        tier: "第三階 · 金句與全副軍裝",
        q: "在《以弗所書》6章10–18節「上帝所賜的全副軍裝」中，哪一件裝備代表「聖靈的寶劍」？",
        options: [
          "上帝的道（聖經真理）",
          "地上的鐵劍和盾牌",
          "金銀財寶",
          "個人的驕傲與自信"
        ],
        ans: 0,
        tip: "《以弗所書》6:17 說：「並戴上救恩的頭盔，拿著聖靈的寶劍，就是上帝的道。」熟讀並運用聖經話語能幫助我們戰勝試探。"
      }
    ],
    P5: [
      {
        tier: "第一階 · 舊約歷史與信心人物",
        q: "在《但以理書》6章，波斯王受大臣慫恿下令三十日內不可向王以外任何神或人祈求，但以理知道禁令已簽署後怎樣回應？",
        options: [
          "仍然一日三次雙膝跪在樓上開著朝向耶路撒冷的窗戶前，禱告感謝上帝，與素常一樣",
          "害怕被扔入獅子坑，決定三十日內完全停止禱告",
          "悄悄逃離波斯國躲藏起來",
          "與敵對的大臣互相報復爭吵"
        ],
        ans: 0,
        tip: "《但以理書》6:10 展現但以理忠貞不移的信仰習慣；後來上帝差遣使者封住獅子的口，保守忠信的僕人。"
      },
      {
        tier: "第二階 · 初期教會與書卷",
        q: "使徒保羅在羅馬被囚期間，仍滿有喜樂地寫下四卷「監獄書信」牧養教會，以下哪一組完全屬於監獄書信？",
        options: [
          "《以弗所書》、《腓立比書》、《歌羅西書》、《腓利門書》",
          "《創世記》、《出埃及記》、《利未記》、《民數記》",
          "《馬太福音》、《馬可福音》、《路加福音》、《約翰福音》",
          "《詩篇》、《箴言》、《傳道書》、《雅歌》"
        ],
        ans: 0,
        tip: "保羅四卷監獄書信為《以弗所書》、《腓立比書》、《歌羅西書》和《腓利門書》，其中《腓立比書》更被譽為「喜樂書信」。"
      },
      {
        tier: "第三階 · 創造智慧與科學探索",
        q: "《耶利米書》10章12節說：「耶和華用能力創造大地，用智慧建立世界，用聰明鋪張穹蒼。」這節經文啟發基督徒學生以甚麼態度學習科學與認識世界？",
        options: [
          "懷著敬畏、好奇與謙卑的心觀察自然規律，讚歎上帝的智慧，並作大地的好管家",
          "認為信仰與科學互相排斥，不應學習數學和科學",
          "隨意破壞環境與浪費自然資源",
          "只靠運氣而不肯努力求知"
        ],
        ans: 0,
        tip: "聖經揭示宇宙是充滿秩序與智慧的受造界；我們學習 STEM 與各科知識，正是探索創造主的奇妙法則並善用知識服侍人群。"
      }
    ],
    P6: [
      {
        tier: "第一階 · 先知書與公義憐憫",
        q: "《彌迦書》6章8節精闢總結了耶和華向世人所要的是甚麼，這三項核心要求是甚麼？",
        options: [
          "行公義，好憐憫，存謙卑的心，與你的上帝同行",
          "獻上千隻公羊和萬條油河，卻不顧念孤兒寡婦",
          "追求權勢、炫耀知識、與人攀比",
          "遠離人群，完全不關心社會公義"
        ],
        ans: 0,
        tip: "《彌迦書》6:8（和合本）：「世人哪，耶和華已指示你何為善。祂向你所要的是甚麼呢？只要你行公義，好憐憫，存謙卑的心，與你的上帝同行。」"
      },
      {
        tier: "第二階 · 耶穌復活與大使命",
        q: "主耶穌復活後在加利利向門徒頒布「大使命」（《馬太福音》28:18–20），吩咐門徒做甚麼並賜下哪一個寶貴應許？",
        options: [
          "去使萬民作主的門徒，奉父、子、聖靈的名給他們施洗，凡主所吩咐的都教訓他們遵守；主應許常與我們同在，直到世界的末了",
          "留在耶路撒冷不要向其他民族傳揚福音",
          "單靠武力征服周邊國家",
          "等到完全沒有困難時才開始服侍他人"
        ],
        ans: 0,
        tip: "《馬太福音》28:19–20 的大使命是普世教會兩千年來宣教與教育服侍的動力，而「我就常與你們同在，直到世界的末了」是門徒最深厚的力量。"
      },
      {
        tier: "第三階 · 基督徒品格與數碼時代實踐",
        q: "升讀中一前，面對人工智能（AI）與社交媒體的種種誘惑，基督徒小領袖應如何實踐《箴言》4章23節「你要保守你心，勝過保守一切」？",
        options: [
          "以聖經真理慎思明辨、誠實使用科技而非抄襲作弊、拒絕網絡欺凌，並以愛心和正直建造身邊的人",
          "只要別人不知道，在網上匿名攻擊同學也沒有問題",
          "把所有功課全交給 AI 代寫而不自己思考學習",
          "在網上隨意公開自己與同學的個人私隱資料"
        ],
        ans: 0,
        tip: "《箴言》4:23 說「因為一生的果效是由心發出」；在數碼與 AI 時代，誠信、節制、辨別真偽與關愛他人更是作光作鹽的具體見證。"
      }
    ]
  };

  function detectLessonGrade() {
    var path = (window.location && window.location.pathname) ? decodeURIComponent(window.location.pathname) : "";
    var m = path.match(/\/Bible\/(P[1-6])\/\d+_/i);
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
        if (el.closest && el.closest("#kyc-bible-modal")) continue;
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
            if (tgt === pillEl || (tgt && tgt.closest && (tgt.closest("#kyc-bible-pill") || tgt.closest("#kyc-bible-modal")))) continue;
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
    if (document.getElementById("kyc-bible-pill")) return;

    var items = GIFTED_BANK[grade] || GIFTED_BANK.P3;
    var solved = {};
    var gZh = { P1: "小一", P2: "小二", P3: "小三", P4: "小四", P5: "小五", P6: "小六" }[grade] || grade;

    var style = document.createElement("style");
    style.textContent =
      "#kyc-bible-pill{position:fixed;bottom:12px;left:12px;z-index:9990;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9999px;background:linear-gradient(135deg,#e11d48,#d97706);color:#fff;font:700 12px/1.2 'Noto Sans TC','Nunito',system-ui,sans-serif;border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 20px rgba(225,29,72,.32);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;}" +
      "#kyc-bible-pill:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(225,29,72,.42);}" +
      "#kyc-bible-modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;}" +
      "#kyc-bible-modal.open{display:flex;}" +
      ".kyc-bible-card{width:100%;max-width:680px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border-radius:24px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:'Noto Sans TC','Nunito',system-ui,sans-serif;}" +
      ".kyc-bible-opt{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid #e2e8f0;background:#fff1f2;color:#1e293b;font-weight:600;font-size:14px;margin-top:8px;cursor:pointer;transition:all .15s;}" +
      ".kyc-bible-opt:hover{border-color:#e11d48;background:#ffe4e6;}" +
      ".kyc-bible-opt.ok{border-color:#10b981;background:#ecfdf5;color:#065f46;}" +
      ".kyc-bible-opt.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;}";
    document.head.appendChild(style);

    var pill = document.createElement("button");
    pill.id = "kyc-bible-pill";
    pill.type = "button";

    function updatePillText() {
      var count = Object.keys(solved).length;
      pill.textContent = "✝️ 資優聖經 " + gZh + " (" + count + "/" + items.length + ")";
    }
    updatePillText();

    var modal = document.createElement("div");
    modal.id = "kyc-bible-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    function renderModal() {
      var card = document.createElement("div");
      card.className = "kyc-bible-card";

      var header = document.createElement("div");
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #fecdd3;padding-bottom:12px;margin-bottom:16px;";
      var titleBox = document.createElement("div");
      titleBox.innerHTML =
        "<div style='font-size:11px;font-weight:800;color:#be123c;letter-spacing:.08em;'>香港小學聖經科（和合本繁體・六大範疇） · " + gZh + "</div>" +
        "<div style='font-size:20px;font-weight:800;color:#0f172a;'>資優聖經三階智慧探究</div>";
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
        box.style.cssText = "border:1px solid #fecdd3;border-radius:16px;padding:16px;margin-bottom:14px;background:#ffffff;";

        var topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
        var badge = document.createElement("span");
        badge.textContent = item.tier;
        badge.style.cssText = "font-size:11px;font-weight:800;padding:3px 10px;border-radius:9999px;background:#ffe4e6;color:#9f1239;";
        var audioBtn = document.createElement("button");
        audioBtn.type = "button";
        audioBtn.textContent = "🔊 粵語朗讀";
        audioBtn.style.cssText = "font-size:11px;font-weight:700;padding:3px 9px;border-radius:9999px;background:#fef3c7;color:#92400e;border:none;cursor:pointer;";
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
          btn.className = "kyc-bible-opt";
          btn.textContent = opt.txt;
          btn.onclick = function () {
            var siblings = box.querySelectorAll(".kyc-bible-opt");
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
  window.BibleCommon = {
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
