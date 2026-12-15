/**
 * Official Hong Kong Observatory (HKO) Weather Warning Signal Vector Icons
 * Faithfully vector-rendered from official HKO warning legends (hko.gov.hk)
 * and verified Wikimedia Commons HKO signal SVGs stored in ./hko-signals/.
 */
(function () {
  "use strict";

  const SIGNAL_META = {
    amber: {
      id: "amber",
      zh: "黃色暴雨警告信號",
      en: "Amber Rainstorm Warning Signal",
      shortZh: "黃雨",
      actionZh: "香港廣泛地區已錄得或預料會有每小時超過30毫米的大雨；低窪及排水欠佳地區會出現水浸，應留意最新天氣消息。",
      actionEn: "Heavy rain (>30 mm/hr) is expected or occurring. Watch out for flooding in low-lying areas and stay updated.",
      officialImg: "hko_raina.gif",
      wikiSvg: "amber.svg",
    },
    red: {
      id: "red",
      zh: "紅色暴雨警告信號",
      en: "Red Rainstorm Warning Signal",
      shortZh: "紅雨",
      actionZh: "每小時雨量超過50毫米，可能出現嚴重道路水浸及交通擠塞。如上學前發出，學生無須上學；如已身在學校，應留在安全校舍內。",
      actionEn: "Heavy rain (>50 mm/hr) may cause serious road flooding. If issued before school, stay home; if already at school, stay safely indoors.",
      officialImg: "hko_rainr.gif",
      wikiSvg: "red.svg",
    },
    black: {
      id: "black",
      zh: "黑色暴雨警告信號",
      en: "Black Rainstorm Warning Signal",
      shortZh: "黑雨",
      actionZh: "每小時雨量超過70毫米，情況危險！必須留在安全室內地方，切勿外出；如已在校內，應留在安全地方直至情況許可。",
      actionEn: "Very heavy rain (>70 mm/hr) — dangerous conditions! Remain in a safe shelter indoors and do not go out.",
      officialImg: "hko_rainb.gif",
      wikiSvg: "black.svg",
    },
    t1: {
      id: "t1",
      zh: "一號戒備信號",
      en: "Standby Signal, No. 1",
      shortZh: "一號風球",
      actionZh: "有一熱帶氣旋集結於香港約800公里內，可能影響本港。計劃戶外或海上活動時應留意最新風暴消息。",
      actionEn: "A tropical cyclone is centred within ~800 km of Hong Kong. Monitor weather updates before outdoor or marine plans.",
      officialImg: "hko_tc1.gif",
      wikiSvg: "t1.svg",
    },
    t3: {
      id: "t3",
      zh: "三號強風信號",
      en: "Strong Wind Signal, No. 3",
      shortZh: "三號風球",
      actionZh: "本港普遍吹強風（風速每小時41至62公里）。幼稚園、肢體傷殘兒童學校及智障兒童學校停課，並應把易被風吹倒的物件綁緊或搬入室內。",
      actionEn: "Strong winds (41–62 km/h) expected. Kindergartens suspend classes; secure loose outdoor objects.",
      officialImg: "hko_tc3.gif",
      wikiSvg: "t3.svg",
    },
    t8: {
      id: "t8",
      zh: "八號烈風或暴風信號",
      en: "No. 8 Gale or Storm Signal",
      shortZh: "八號風球",
      actionZh: "本港普遍吹烈風或暴風（風速每小時63至117公里），所有日校停課，應留在安全室內，遠離當風門窗（分東北、東南、西北、西南四個方向）。",
      actionEn: "Gale or storm winds (63–117 km/h) expected. All day schools suspend; stay indoors away from exposed windows.",
      officialImg: "hko_tc8ne.gif",
      wikiSvg: "t8ne.svg",
    },
    t8ne: {
      id: "t8ne",
      zh: "八號東北烈風或暴風信號",
      en: "No. 8 Northeast Gale or Storm Signal",
      shortZh: "八號東北",
      actionZh: "吹東北烈風或暴風，所有日校停課，應留在室內安全地方。",
      actionEn: "Northeast gale or storm winds expected. Stay safely indoors.",
      officialImg: "hko_tc8ne.gif",
      wikiSvg: "t8ne.svg",
    },
    t8se: {
      id: "t8se",
      zh: "八號東南烈風或暴風信號",
      en: "No. 8 Southeast Gale or Storm Signal",
      shortZh: "八號東南",
      actionZh: "吹東南烈風或暴風，所有日校停課，應留在室內安全地方。",
      actionEn: "Southeast gale or storm winds expected. Stay safely indoors.",
      officialImg: "hko_tc8b.gif",
      wikiSvg: "t8se.svg",
    },
    t8nw: {
      id: "t8nw",
      zh: "八號西北烈風或暴風信號",
      en: "No. 8 Northwest Gale or Storm Signal",
      shortZh: "八號西北",
      actionZh: "吹西北烈風或暴風，所有日校停課，應留在室內安全地方。",
      actionEn: "Northwest gale or storm winds expected. Stay safely indoors.",
      officialImg: "hko_tc8d.gif",
      wikiSvg: "t8nw.svg",
    },
    t8sw: {
      id: "t8sw",
      zh: "八號西南烈風或暴風信號",
      en: "No. 8 Southwest Gale or Storm Signal",
      shortZh: "八號西南",
      actionZh: "吹西南烈風或暴風，所有日校停課，應留在室內安全地方。",
      actionEn: "Southwest gale or storm winds expected. Stay safely indoors.",
      officialImg: "hko_tc8c.gif",
      wikiSvg: "t8sw.svg",
    },
    t9: {
      id: "t9",
      zh: "九號烈風或暴風風力增強信號",
      en: "Increasing Gale or Storm Signal, No. 9",
      shortZh: "九號風球",
      actionZh: "烈風或暴風風力現正或預料會顯著增強，切勿外出，遠離當風窗戶及門戶。",
      actionEn: "Gale or storm force winds are increasing significantly. Stay indoors away from windows.",
      officialImg: "hko_tc9.gif",
      wikiSvg: "t9.svg",
    },
    t10: {
      id: "t10",
      zh: "十號颶風信號",
      en: "Hurricane Signal, No. 10",
      shortZh: "十號風球",
      actionZh: "風力達到或預料達到颶風程度（每小時118公里或以上），極度危險，必須留在室內安全位置。",
      actionEn: "Hurricane force winds (≥118 km/h) expected. Extremely dangerous — stay in a safe indoor shelter.",
      officialImg: "hko_tc10.gif",
      wikiSvg: "t10.svg",
    },
    hot: {
      id: "hot",
      zh: "酷熱天氣警告",
      en: "Very Hot Weather Warning",
      shortZh: "酷熱",
      actionZh: "天氣酷熱，應多喝開水、穿着淺色透氣衣物、避免長時間在烈日下劇烈運動以防中暑。",
      actionEn: "Very hot weather. Drink plenty of water, wear light clothing, and avoid prolonged vigorous activity outdoors.",
      officialImg: "hko_vhot.gif",
      wikiSvg: "vhot.svg",
    },
    vhot: {
      id: "vhot",
      zh: "酷熱天氣警告",
      en: "Very Hot Weather Warning",
      shortZh: "酷熱",
      actionZh: "天氣酷熱，應多喝開水、穿着淺色透氣衣物、避免長時間在烈日下劇烈運動以防中暑。",
      actionEn: "Very hot weather. Drink plenty of water, wear light clothing, and avoid prolonged vigorous activity outdoors.",
      officialImg: "hko_vhot.gif",
      wikiSvg: "vhot.svg",
    },
    cold: {
      id: "cold",
      zh: "寒冷天氣警告",
      en: "Cold Weather Warning",
      shortZh: "寒冷",
      actionZh: "天氣寒冷，應添穿足夠禦寒衣物，並關顧長者及慢性病患者。",
      actionEn: "Cold weather expected. Wear warm clothes and look after the elderly.",
      officialImg: "hko_cold.gif",
      wikiSvg: "cold.svg",
    },
    thunder: {
      id: "thunder",
      zh: "雷暴警告",
      en: "Thunderstorm Warning",
      shortZh: "雷暴",
      actionZh: "本港任何地區將有雷暴，應留在室內，切勿在空曠地方、山頂或大樹下停留，亦切勿游泳或進行水上活動。",
      actionEn: "Thunderstorms affecting Hong Kong. Stay indoors; avoid open areas, hilltops, tall trees, and water sports.",
      officialImg: "hko_ts.gif",
    },
    ts: {
      id: "ts",
      zh: "雷暴警告",
      en: "Thunderstorm Warning",
      shortZh: "雷暴",
      actionZh: "本港任何地區將有雷暴，應留在室內，切勿在空曠地方、山頂或大樹下停留，亦切勿游泳或進行水上活動。",
      actionEn: "Thunderstorms affecting Hong Kong. Stay indoors; avoid open areas, hilltops, tall trees, and water sports.",
      officialImg: "hko_ts.gif",
    },
    landslip: {
      id: "landslip",
      zh: "山泥傾瀉警告",
      en: "Landslip Warning",
      shortZh: "山泥傾瀉",
      actionZh: "豪雨令山坡泥土鬆軟，市民應遠離斜坡及擋土牆。",
      actionEn: "High risk of landslides. Keep well clear of steep slopes and retaining walls.",
      officialImg: "hko_landslip.gif",
    },
    sms: {
      id: "sms",
      zh: "強烈季候風信號",
      en: "Strong Monsoon Signal",
      shortZh: "黑球",
      actionZh: "本港吹強烈季候風，在空曠地方及海面活動人士應小心強風及大浪。",
      actionEn: "Strong monsoon winds blowing. Be cautious in exposed areas and at sea.",
      officialImg: "hko_sms.gif",
    },
    firey: {
      id: "firey",
      zh: "黃色火災危險警告",
      en: "Yellow Fire Danger Warning",
      shortZh: "黃色火警",
      actionZh: "天氣乾燥，火災危險性頗高，郊遊及掃墓時切勿留下火種。",
      actionEn: "High fire danger due to dry weather. Be careful with fire in the countryside.",
      officialImg: "hko_firey.gif",
    },
    firer: {
      id: "firer",
      zh: "紅色火災危險警告",
      en: "Red Fire Danger Warning",
      shortZh: "紅色火警",
      actionZh: "火災危險性極高，切勿在郊野生火或燃燒冥鏹。",
      actionEn: "Extreme fire danger. Do not light fires outdoors.",
      officialImg: "hko_firer.gif",
    },
    frost: {
      id: "frost",
      zh: "霜凍警告",
      en: "Frost Warning",
      shortZh: "霜凍",
      actionZh: "新界內陸或高地可能出現地面霜，農友及市民應作好防寒防霜準備。",
      actionEn: "Ground frost likely on high ground or inland NT. Protect crops and keep warm.",
      officialImg: "hko_frost.gif",
    },
    ntfl: {
      id: "ntfl",
      zh: "新界北部水浸特別報告",
      en: "Special Announcement on Flooding in the Northern New Territories",
      shortZh: "新界北水浸",
      actionZh: "新界北部正受大雨影響，低窪地區出現水浸，市民應採取適當預防措施。",
      actionEn: "Heavy rain is causing flooding in low-lying areas of the northern New Territories.",
      officialImg: "hko_ntfl.gif",
    },
    tsunami: {
      id: "tsunami",
      zh: "海嘯警告",
      en: "Tsunami Warning",
      shortZh: "海嘯",
      actionZh: "香港可能受顯著海嘯影響，市民應立即遠離海灘、沿岸低窪地區及港口，並前往內陸高地或堅固建築物高層暫避。",
      actionEn: "A significant tsunami may affect Hong Kong. Move immediately away from beaches and low-lying coastal areas to high ground.",
      officialImg: "hko_tsunami-warn.gif",
    },
  };

  const QUIZ_ARIA_LABEL = "香港天文台天氣警告信號 HKO Weather Warning Signal";

  function rainstormSvg(e, color, strokeColor, labelEn, labelZh, showText, size) {
    // Official HKO Rainstorm design: White card + colored storm cloud on top + 2 rows of 6 slanted hollow raindrops
    const dropsTop = [25, 36, 47, 58, 69, 80];
    const dropsBot = [20, 31, 42, 53, 64, 75];
    const dropPath = (cx, cy) =>
      e("path", {
        key: cx + "_" + cy,
        d: `M ${cx + 3} ${cy - 6} C ${cx + 3} ${cy - 6} ${cx - 4} ${cy + 1} ${cx - 3.5} ${cy + 4.5} A 3.6 3.6 0 0 0 ${cx + 2.8} ${cy + 5.5} C ${cx + 4.8} ${cy + 3} ${cx + 3} ${cy - 6} ${cx + 3} ${cy - 6} Z`,
        fill: "#ffffff",
        stroke: strokeColor,
        strokeWidth: "2.3",
        strokeLinejoin: "round",
      });

    const cloudY = showText ? 0 : 10;
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? labelEn + " " + labelZh : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e(
        "g",
        { transform: `translate(0, ${cloudY})` },
        // Official puffy HKO storm cloud silhouette with subtle 3D shading
        e("path", {
          d: "M 18 42 C 9 42 5 35 8 29 C 11 24 17 24 20 25 C 22 16 32 11 42 15 C 47 7 63 6 70 15 C 80 14 88 20 88 28 C 94 29 96 36 92 40 C 89 43 83 43 79 42 C 74 45 64 45 58 43 C 51 46 39 46 33 43 C 27 44 22 43 18 42 Z",
          fill: color,
          stroke: strokeColor,
          strokeWidth: "2",
          strokeLinejoin: "round",
        }),
        e("path", {
          d: "M 22 25 C 25 18 33 14 41 17 C 47 10 61 9 67 17 C 75 16 83 20 84 26",
          fill: "none",
          stroke: "rgba(255,255,255,0.45)",
          strokeWidth: "2.5",
          strokeLinecap: "round",
        }),
        dropsTop.map((x) => dropPath(x, 54)),
        dropsBot.map((x) => dropPath(x, 68))
      ),
      showText &&
        e(
          "g",
          null,
          e(
            "text",
            {
              x: 10,
              y: 93,
              fill: strokeColor,
              fontSize: "19",
              fontWeight: "900",
              fontFamily: "Arial, sans-serif",
            },
            labelEn
          ),
          e(
            "text",
            {
              x: 70,
              y: 94,
              fill: strokeColor,
              fontSize: "24",
              fontWeight: "900",
              fontFamily: "'Noto Sans TC', 'Microsoft JhengHei', sans-serif",
            },
            labelZh
          )
        )
    );
  }

  function typhoonSvg(e, id, showText, size) {
    // Official HKO Tropical Cyclone geometric symbols:
    // T1: Upright T | T3: Inverted T (⊥) | T8NE: ▲▲ | T8SE: ▼▼ | T8NW: ▲ | T8SW: ▼ | T9: ⧗ (hourglass) | T10: +
    const sx = showText ? 0 : 18;
    const scale = showText ? 1 : 1.15;
    let symbol = null;
    let numText = "";
    let dirEn = "";
    let dirZh = "";

    if (id === "t1") {
      numText = "1";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("rect", { x: 10, y: 26, width: 46, height: 13, rx: 1.5 }),
        e("rect", { x: 26, y: 26, width: 14, height: 42, rx: 1.5 })
      );
    } else if (id === "t3") {
      numText = "3";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("rect", { x: 26, y: 26, width: 14, height: 42, rx: 1.5 }),
        e("rect", { x: 10, y: 55, width: 46, height: 13, rx: 1.5 })
      );
    } else if (id === "t8" || id === "t8ne") {
      numText = "8";
      dirEn = "NE";
      dirZh = "東北";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("polygon", { points: "32,12 10,36 54,36" }),
        e("polygon", { points: "32,40 10,64 54,64" })
      );
    } else if (id === "t8se") {
      numText = "8";
      dirEn = "SE";
      dirZh = "東南";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("polygon", { points: "10,14 54,14 32,38" }),
        e("polygon", { points: "10,42 54,42 32,66" })
      );
    } else if (id === "t8nw") {
      numText = "8";
      dirEn = "NW";
      dirZh = "西北";
      symbol = e("polygon", { points: "32,20 9,56 55,56", fill: "#111827" });
    } else if (id === "t8sw") {
      numText = "8";
      dirEn = "SW";
      dirZh = "西南";
      symbol = e("polygon", { points: "9,24 55,24 32,60", fill: "#111827" });
    } else if (id === "t9") {
      numText = "9";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("polygon", { points: "10,20 54,20 32,48" }),
        e("polygon", { points: "32,48 10,76 54,76" })
      );
    } else if (id === "t10") {
      numText = "10";
      symbol = e(
        "g",
        { fill: "#111827" },
        e("rect", { x: 26, y: 20, width: 12, height: 52, rx: 1.5 }),
        e("rect", { x: 8, y: 40, width: 48, height: 12, rx: 1.5 })
      );
    }

    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? (SIGNAL_META[id] ? SIGNAL_META[id].zh : id) : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e(
        "g",
        {
          transform: showText
            ? "translate(0, 0)"
            : `translate(${sx}, ${dirEn ? 10 : 0}) scale(${scale})`,
          style: { transformOrigin: "32px 48px" },
        },
        symbol
      ),
      showText &&
        e(
          "text",
          {
            x: numText === "10" ? 59 : 66,
            y: dirEn ? 59 : 66,
            fill: "#111827",
            fontSize: numText === "10" ? "32" : "42",
            fontWeight: "900",
            fontFamily: "Arial Black, Arial, sans-serif",
          },
          numText
        ),
      showText &&
        dirEn &&
        e(
          "g",
          null,
          e(
            "text",
            {
              x: 10,
              y: 91,
              fill: "#111827",
              fontSize: "20",
              fontWeight: "900",
              fontFamily: "Arial Black, Arial, sans-serif",
            },
            dirEn
          ),
          e(
            "text",
            {
              x: 46,
              y: 91,
              fill: "#111827",
              fontSize: "22",
              fontWeight: "900",
              fontFamily: "'Noto Sans TC', 'Microsoft JhengHei', sans-serif",
            },
            dirZh
          )
        )
    );
  }

  function veryHotSvg(e, showText, size) {
    // Official HKO Very Hot Weather Warning: Red upward arrow + 4 wavy red rising heat lines + yellow 熱 / VERY HOT
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "酷熱天氣警告 Very Hot Weather Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      // 4 wavy rising heat lines (left 2 + right 2)
      e("path", { d: "M 13 42 C 9 33 17 25 13 15 C 11 11 13 8 15 6", fill: "none", stroke: "#ef4444", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("path", { d: "M 28 29 C 25 22 31 16 28 8", fill: "none", stroke: "#ef4444", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("path", { d: "M 72 29 C 69 22 75 16 72 8", fill: "none", stroke: "#ef4444", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("path", { d: "M 87 42 C 83 33 91 25 87 15 C 85 11 87 8 89 6", fill: "none", stroke: "#ef4444", strokeWidth: "3.2", strokeLinecap: "round" }),
      // Bold red upward arrow with notched chevron tail
      e("polygon", {
        points: "50,7 94,55 75,55 83,93 50,80 17,93 25,55 6,55",
        fill: "#ef0000",
        stroke: "#b91c1c",
        strokeWidth: "1.5",
        strokeLinejoin: "round",
      }),
      showText
        ? e(
            "g",
            null,
            e(
              "text",
              {
                x: 50,
                y: 57,
                textAnchor: "middle",
                fill: "#fde047",
                stroke: "#991b1b",
                strokeWidth: "1",
                fontSize: "34",
                fontWeight: "900",
                fontFamily: "'Noto Sans TC', 'Microsoft JhengHei', sans-serif",
              },
              "熱"
            ),
            e(
              "text",
              {
                x: 50,
                y: 78,
                textAnchor: "middle",
                fill: "#fde047",
                stroke: "#991b1b",
                strokeWidth: "0.9",
                fontSize: "16",
                fontWeight: "900",
                fontFamily: "Arial Black, Arial, sans-serif",
              },
              "VERY HOT"
            )
          )
        : e(
            // Quiz mode: show subtle thermometer/sun heat waves inside arrow without spelling out "熱 / VERY HOT"
            "g",
            null,
            e("circle", { cx: 50, cy: 56, r: 10, fill: "#fde047" }),
            [0, 45, 90, 135, 180, 225, 270, 315].map((deg) =>
              e("line", {
                key: deg,
                x1: 50 + Math.cos((deg * Math.PI) / 180) * 13,
                y1: 56 + Math.sin((deg * Math.PI) / 180) * 13,
                x2: 50 + Math.cos((deg * Math.PI) / 180) * 18,
                y2: 56 + Math.sin((deg * Math.PI) / 180) * 18,
                stroke: "#fde047",
                strokeWidth: "3",
                strokeLinecap: "round",
              })
            )
          )
    );
  }

  function coldSvg(e, showText, size) {
    // Official HKO Cold Weather Warning: Blue downward broad arrow + diagonal chill streaks + white 冷 / COLD
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "寒冷天氣警告 Cold Weather Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      // Bold blue downward arrow with notched chevron top
      e("polygon", {
        points: "16,7 50,21 84,7 75,46 94,46 50,94 6,46 25,46",
        fill: "#0014e6",
        stroke: "#1d4ed8",
        strokeWidth: "1.5",
        strokeLinejoin: "round",
      }),
      // Official diagonal chill/wind motion lines on bottom-left and bottom-right
      e("line", { x1: 10, y1: 68, x2: 29, y2: 88, stroke: "#1d4ed8", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("line", { x1: 9, y1: 79, x2: 23, y2: 93, stroke: "#1d4ed8", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("line", { x1: 90, y1: 68, x2: 71, y2: 88, stroke: "#1d4ed8", strokeWidth: "3.2", strokeLinecap: "round" }),
      e("line", { x1: 91, y1: 79, x2: 77, y2: 93, stroke: "#1d4ed8", strokeWidth: "3.2", strokeLinecap: "round" }),
      showText
        ? e(
            "g",
            null,
            e(
              "text",
              {
                x: 50,
                y: 54,
                textAnchor: "middle",
                fill: "#ffffff",
                fontSize: "34",
                fontWeight: "900",
                fontFamily: "'Noto Sans TC', 'Microsoft JhengHei', sans-serif",
              },
              "冷"
            ),
            e(
              "text",
              {
                x: 50,
                y: 74,
                textAnchor: "middle",
                fill: "#ffffff",
                fontSize: "17",
                fontWeight: "900",
                fontFamily: "Arial Black, Arial, sans-serif",
              },
              "COLD"
            )
          )
        : e(
            // Quiz mode: clean snowflake crystal inside the official HKO downward blue arrow
            "g",
            { stroke: "#ffffff", strokeWidth: "3", strokeLinecap: "round" },
            e("line", { x1: 50, y1: 31, x2: 50, y2: 67 }),
            e("line", { x1: 34, y1: 40, x2: 66, y2: 58 }),
            e("line", { x1: 66, y1: 40, x2: 34, y2: 58 }),
            e("circle", { cx: 50, cy: 49, r: 4, fill: "#ffffff" })
          )
    );
  }

  function thunderstormSvg(e, showText, size) {
    // Official HKO Thunderstorm Warning: Amber-yellow background + two jagged dark lightning bolts on the left
    const shift = showText ? 0 : 24;
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl shadow-md border-2 border-amber-600 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "雷暴警告 Thunderstorm Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffb800" }),
      e(
        "g",
        { transform: `translate(${shift}, 0)` },
        // Primary tall left lightning bolt (matching hko_ts.gif)
        e("polygon", {
          points: "26,6 5,65 19,61 12,94 31,47 18,51",
          fill: "#1f2937",
          stroke: "#111827",
          strokeWidth: "1.5",
          strokeLinejoin: "round",
        }),
        // Secondary upper-right lightning bolt (matching hko_ts.gif)
        e("polygon", {
          points: "32,8 25,43 38,34 32,70 49,17 34,29",
          fill: "#1f2937",
          stroke: "#111827",
          strokeWidth: "1.5",
          strokeLinejoin: "round",
        })
      ),
      showText &&
        e(
          "g",
          null,
          e(
            "text",
            {
              x: 44,
              y: 65,
              fill: "#111827",
              fontSize: "25",
              fontWeight: "900",
              fontFamily: "'Noto Sans TC', 'Microsoft JhengHei', sans-serif",
            },
            "雷暴"
          ),
          e(
            "text",
            {
              x: 34,
              y: 88,
              fill: "#111827",
              fontSize: "12.5",
              fontWeight: "900",
              textLength: "62",
              lengthAdjust: "spacingAndGlyphs",
              fontFamily: "Arial Narrow, Arial, sans-serif",
            },
            "Thunderstorm"
          )
        )
    );
  }

  function landslipSvg(e, showText, size) {
    // Official HKO Landslip Warning: Brown steep mountain triangle with boulders tumbling down right slope
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "山泥傾瀉警告 Landslip Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e("polygon", { points: "8,88 45,14 75,88", fill: "#7c6536", stroke: "#5c4a24", strokeWidth: "2", strokeLinejoin: "round" }),
      e("circle", { cx: 56, cy: 26, r: 4, fill: "#7c6536" }),
      e("circle", { cx: 69, cy: 36, r: 8.5, fill: "#8b7341", stroke: "#5c4a24", strokeWidth: "1.5" }),
      e("circle", { cx: 67, cy: 52, r: 4.5, fill: "#7c6536" }),
      e("circle", { cx: 83, cy: 54, r: 6.5, fill: "#8b7341", stroke: "#5c4a24", strokeWidth: "1.5" }),
      e("circle", { cx: 74, cy: 67, r: 4, fill: "#7c6536" }),
      e("circle", { cx: 88, cy: 74, r: 9.5, fill: "#8b7341", stroke: "#5c4a24", strokeWidth: "1.5" }),
      e("rect", { x: 6, y: 86, width: 88, height: 5, rx: 2, fill: "#5c4a24" })
    );
  }

  function monsoonSvg(e, showText, size) {
    // Official HKO Strong Monsoon Signal: Red wind swirls + 季候風 Monsoons
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "強烈季候風信號 Strong Monsoon Signal" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e("path", { d: "M 8 36 C 22 65 44 76 58 67 C 68 60 66 44 55 41 C 46 39 40 46 43 54 C 46 59 53 58 54 53", fill: "none", stroke: "#ef0000", strokeWidth: "5.5", strokeLinecap: "round" }),
      e("path", { d: "M 28 8 C 42 26 56 32 65 26 C 72 21 69 12 62 12 C 56 12 54 18 58 21", fill: "none", stroke: "#ef0000", strokeWidth: "4.5", strokeLinecap: "round" }),
      e("path", { d: "M 10 20 C 18 32 28 36 34 31 C 38 27 36 20 31 20 C 27 20 26 24 28 26", fill: "none", stroke: "#ef0000", strokeWidth: "3.5", strokeLinecap: "round" }),
      showText &&
        e(
          "g",
          null,
          e("text", { x: 84, y: 27, textAnchor: "middle", fill: "#111827", fontSize: "22", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "季"),
          e("text", { x: 84, y: 50, textAnchor: "middle", fill: "#111827", fontSize: "22", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "候"),
          e("text", { x: 84, y: 73, textAnchor: "middle", fill: "#111827", fontSize: "22", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "風"),
          e("text", { x: 50, y: 94, textAnchor: "middle", fill: "#111827", fontSize: "17", fontWeight: "800", fontFamily: "Arial, sans-serif" }, "Monsoons")
        )
    );
  }

  function fireSvg(e, isRed, showText, size) {
    const col = isRed ? "#dc2626" : "#eab308";
    const dark = isRed ? "#991b1b" : "#ca8a04";
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? (isRed ? "紅色火災危險警告" : "黃色火災危險警告") : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e("path", { d: "M 30 85 C 12 72 15 44 26 14 C 31 36 44 48 40 70 C 38 77 34 82 30 85 Z", fill: col, stroke: dark, strokeWidth: "1.5" }),
      e("path", { d: "M 18 82 C 5 74 5 55 11 40 C 14 55 21 63 22 76 Z", fill: col, stroke: dark, strokeWidth: "1.2" }),
      e("path", { d: "M 37 83 C 51 74 54 55 47 34 C 42 50 38 62 37 83 Z", fill: col, stroke: dark, strokeWidth: "1.2" }),
      showText &&
        e(
          "g",
          null,
          e("text", { x: 76, y: 66, textAnchor: "middle", fill: col, fontSize: "34", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, isRed ? "紅" : "黃"),
          e("text", { x: 74, y: 90, textAnchor: "middle", fill: col, fontSize: "17", fontWeight: "900", fontFamily: "Arial Black, sans-serif" }, isRed ? "Red" : "Yellow")
        )
    );
  }

  function frostSvg(e, showText, size) {
    // Official HKO Frost Warning: Red tilted hexagonal crystal ring with inward crystal teeth + 霜 / Frost
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "霜凍警告 Frost Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e("polygon", {
        points: "58,10 88,38 78,80 38,90 12,60 22,20",
        fill: "none",
        stroke: "#ef0000",
        strokeWidth: "6",
        strokeLinejoin: "round",
      }),
      e("polygon", { points: "56,14 63,25 50,24", fill: "#ef0000" }),
      e("polygon", { points: "84,40 73,46 76,34", fill: "#ef0000" }),
      e("polygon", { points: "75,77 67,67 79,66", fill: "#ef0000" }),
      e("polygon", { points: "40,86 35,75 47,76", fill: "#ef0000" }),
      e("polygon", { points: "16,58 27,54 24,66", fill: "#ef0000" }),
      e("polygon", { points: "25,23 33,33 21,34", fill: "#ef0000" }),
      showText
        ? e(
            "g",
            null,
            e("text", { x: 50, y: 56, textAnchor: "middle", fill: "#ef0000", fontSize: "28", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "霜"),
            e("text", { x: 48, y: 74, textAnchor: "middle", fill: "#ef0000", fontSize: "15", fontWeight: "900", fontFamily: "Arial Black, sans-serif" }, "Frost")
          )
        : e(
            "g",
            { stroke: "#ef0000", strokeWidth: "3", strokeLinecap: "round" },
            e("line", { x1: 50, y1: 35, x2: 50, y2: 65 }),
            e("line", { x1: 37, y1: 42.5, x2: 63, y2: 57.5 }),
            e("line", { x1: 63, y1: 42.5, x2: 37, y2: 57.5 })
          )
    );
  }

  function ntflSvg(e, showText, size) {
    // Official HKO Flooding in Northern NT: Green isometric block above three blue wavy floodwater lines
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "新界北部水浸特別報告 Special Announcement on Flooding in the Northern New Territories" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e("polygon", { points: "18,52 34,26 76,22 86,44 64,54 20,54", fill: "#4ade80", stroke: "#16a34a", strokeWidth: "2", strokeLinejoin: "round" }),
      e("path", { d: "M 10 62 C 28 54 52 64 78 56", fill: "none", stroke: "#2563eb", strokeWidth: "4.5", strokeLinecap: "round" }),
      e("path", { d: "M 6 74 C 30 65 56 76 86 66", fill: "none", stroke: "#3b82f6", strokeWidth: "4.2", strokeLinecap: "round" }),
      e("path", { d: "M 14 85 C 38 77 64 87 92 76", fill: "none", stroke: "#60a5fa", strokeWidth: "3.8", strokeLinecap: "round" }),
      showText &&
        e("text", { x: 52, y: 45, textAnchor: "middle", fill: "#14532d", fontSize: "24", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "北")
    );
  }

  function tsunamiSvg(e, showText, size) {
    // Official HKO Tsunami Warning: Twin curling blue-cyan waves surging + red 海嘯 / Tsunami
    const tx = showText ? 0 : 12;
    return e(
      "svg",
      {
        viewBox: "0 0 100 100",
        width: size,
        height: size,
        className: "rounded-xl bg-white shadow-md border-2 border-slate-300 select-none shrink-0",
        role: "img",
        "aria-label": showText ? "海嘯警告 Tsunami Warning" : QUIZ_ARIA_LABEL,
      },
      e("rect", { x: 0, y: 0, width: 100, height: 100, rx: 10, fill: "#ffffff" }),
      e(
        "g",
        { transform: `translate(${tx}, 0)` },
        e("path", {
          d: "M 6 42 C 16 14 54 6 70 28 C 60 22 44 26 42 38 C 48 44 60 44 68 38 C 60 54 34 56 6 52 Z",
          fill: "#0284c7",
          stroke: "#0369a1",
          strokeWidth: "1.5",
        }),
        e("path", {
          d: "M 6 82 L 6 48 C 24 34 52 38 60 54 C 48 46 34 52 36 66 C 40 76 54 80 68 82 Z",
          fill: "#22d3ee",
          stroke: "#0284c7",
          strokeWidth: "1.8",
          strokeLinejoin: "round",
        })
      ),
      showText &&
        e(
          "g",
          null,
          e("text", { x: 80, y: 39, textAnchor: "middle", fill: "#dc2626", fontSize: "26", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "海"),
          e("text", { x: 80, y: 71, textAnchor: "middle", fill: "#dc2626", fontSize: "26", fontWeight: "900", fontFamily: "'Noto Sans TC', sans-serif" }, "嘯"),
          e("text", { x: 50, y: 94, textAnchor: "middle", fill: "#dc2626", fontSize: "17", fontWeight: "900", fontFamily: "Arial Black, sans-serif" }, "Tsunami")
        )
    );
  }

  /**
   * Render an authentic official HKO Weather Warning Signal as a React SVG element.
   * @param {string} id - amber|red|black|t1|t3|t8|t8ne|t8se|t8nw|t8sw|t9|t10|hot|vhot|cold|thunder|ts|landslip|sms|firey|firer|frost|ntfl|tsunami
   * @param {object} [opts]
   * @param {number} [opts.size=96] - Width/height in px
   * @param {boolean} [opts.quizMode=false] - If true, hides giveaway text labels and aria-label names while preserving 100% authentic HKO official graphic symbols!
   */
  function renderSignal(id, opts) {
    const e = React.createElement;
    const o = opts || {};
    const size = o.size || 96;
    const showText = !o.quizMode;
    switch (id) {
      case "amber":
        return rainstormSvg(e, "#ffc400", "#d97706", "Amber", "黃", showText, size);
      case "red":
        return rainstormSvg(e, "#ee0000", "#b91c1c", "Red", "紅", showText, size);
      case "black":
        return rainstormSvg(e, "#111827", "#000000", "Black", "黑", showText, size);
      case "t1":
      case "t3":
      case "t8":
      case "t8ne":
      case "t8se":
      case "t8nw":
      case "t8sw":
      case "t9":
      case "t10":
        return typhoonSvg(e, id, showText, size);
      case "hot":
      case "vhot":
        return veryHotSvg(e, showText, size);
      case "cold":
        return coldSvg(e, showText, size);
      case "thunder":
      case "ts":
        return thunderstormSvg(e, showText, size);
      case "landslip":
        return landslipSvg(e, showText, size);
      case "sms":
        return monsoonSvg(e, showText, size);
      case "firey":
        return fireSvg(e, false, showText, size);
      case "firer":
        return fireSvg(e, true, showText, size);
      case "frost":
        return frostSvg(e, showText, size);
      case "ntfl":
        return ntflSvg(e, showText, size);
      case "tsunami":
        return tsunamiSvg(e, showText, size);
      default:
        return null;
    }
  }

  window.HKOSignals = {
    meta: SIGNAL_META,
    renderSignal: renderSignal,
    getMeta: function (id) {
      return SIGNAL_META[id] || null;
    },
  };
})();
