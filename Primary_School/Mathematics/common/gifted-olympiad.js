(function () {
  "use strict";
  if (window.__KYC_MATH_OLYMP_MOUNTED__) return;

  // Only activate inside a Primary Math topic folder: .../Mathematics/P[1-6]/<topic>/...
  var pathMatch = decodeURIComponent(window.location.pathname).match(
    /\/Primary_School\/Mathematics\/(P[1-6])\/([^/]+)\//i
  );
  if (!pathMatch) return;
  window.__KYC_MATH_OLYMP_MOUNTED__ = true;

  var GRADE = pathMatch[1].toUpperCase();
  var GRADE_NUM = parseInt(GRADE.slice(1), 10) || 1;
  var TOPIC_DIR = pathMatch[2];
  var STORAGE_KEY = "kyc_gifted_math_v1_" + GRADE + "_" + TOPIC_DIR;

  function ri(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }
  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }
  function ordEn(n) {
    var v = n % 100;
    if (v >= 11 && v <= 13) return n + "th";
    var last = n % 10;
    if (last === 1) return n + "st";
    if (last === 2) return n + "nd";
    if (last === 3) return n + "rd";
    return n + "th";
  }
  function makeBilingualMCQ(correctZh, wrongsZh, correctEn, wrongsEn) {
    var pairs = [{ zh: String(correctZh), en: String(correctEn), ok: true }];
    var seenZh = [String(correctZh)];
    var seenEn = [String(correctEn)];
    var len = Math.min(wrongsZh.length, wrongsEn.length);
    for (var i = 0; i < len && pairs.length < 4; i++) {
      var wz = String(wrongsZh[i]);
      var we = String(wrongsEn[i]);
      if (seenZh.indexOf(wz) === -1 && seenEn.indexOf(we) === -1) {
        seenZh.push(wz);
        seenEn.push(we);
        pairs.push({ zh: wz, en: we, ok: false });
      }
    }
    var guard = 1;
    while (pairs.length < 4) {
      var fz = String(correctZh) + " · #" + guard;
      var fe = String(correctEn) + " · #" + guard;
      if (seenZh.indexOf(fz) === -1 && seenEn.indexOf(fe) === -1) {
        seenZh.push(fz);
        seenEn.push(fe);
        pairs.push({ zh: fz, en: fe, ok: false });
      }
      guard++;
    }
    var shuffled = shuffle(pairs);
    var optsZh = [], optsEn = [], ansIdx = 0;
    for (var k = 0; k < shuffled.length; k++) {
      optsZh.push(shuffled[k].zh);
      optsEn.push(shuffled[k].en);
      if (shuffled[k].ok) ansIdx = k;
    }
    return { optsZh: optsZh, optsEn: optsEn, ansIdx: ansIdx };
  }
  function makeMCQ(correctVal, wrongs, fmt) {
    var f = fmt || function (v) { return String(v); };
    var cStr = f(correctVal);
    var set = [cStr];
    for (var i = 0; i < wrongs.length && set.length < 4; i++) {
      var wStr = f(wrongs[i]);
      if (set.indexOf(wStr) === -1) set.push(wStr);
    }
    var guard = 1;
    while (set.length < 4) {
      var fallback;
      if (typeof correctVal === "number") {
        fallback = f(correctVal + guard);
      } else {
        var numMatch = cStr.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
        if (numMatch) {
          var baseNum = parseFloat(numMatch[2]);
          var bumped = Number.isInteger(baseNum) ? baseNum + guard : Number((baseNum + guard).toFixed(2));
          fallback = numMatch[1] + bumped + numMatch[3];
        } else {
          fallback = cStr + " · #" + guard;
        }
      }
      if (set.indexOf(fallback) === -1) set.push(fallback);
      guard++;
    }
    var opts = shuffle(set);
    return { opts: opts, ansIdx: opts.indexOf(cStr) };
  }

  // Classify every one of the 257 Primary Math topic directories into an exact Olympiad domain
  function detectDomain(dir) {
    var d = dir.toLowerCase();
    if (/ordinal|left_right|positions|counting_1_to_10/.test(d)) return "ordinal_queue";
    if (/number_bonds|zero_concept|counting_objects/.test(d)) return "number_bonds_magic";
    if (/odd_even|even_odd|skip_counting|patterns_/.test(d)) return "odd_even_parity";
    if (/circle_/.test(d)) return "circle_geometry";
    if (/speed_/.test(d)) return "speed_motion";
    if (/ratio_|scale_/.test(d)) return "ratio_proportion";
    if (/percent|discount|interest|money|coins/.test(d)) return "percentages_finance";
    if (/prime|factors_multiples/.test(d)) return "primes_factors";
    if (/fraction/.test(d)) return "fractions_olympiad";
    if (/decimal|rounding|estimat/.test(d)) return "decimals_rounding";
    if (/order_of_ops|mixed_operations/.test(d)) return "order_of_ops";
    if (/algebra|equation|word_problems_multi|problem_solving|math_challenge|math_games/.test(d)) return "algebra_equations";
    if (/volume|cylinder|prism|3d_|shapes_3d|nets/.test(d)) return "volume_3d_nets";
    if (/perimeter|area/.test(d)) return "perimeter_area";
    if (/angle|polygon|quadrilateral|symmetry|shapes_2d|2d_shapes|shapes_explorer|shape_properties|lines_|tessellation/.test(d)) return "shapes_angles_sym";
    if (/clock|time|calendar|days_week/.test(d)) return "time_calendar_tz";
    if (/coordinate|compass|direction/.test(d)) return "coordinates_compass";
    if (/chart|graph|pictogram|tally|average|mean|median|mode|probabil|sorting_objects/.test(d)) return "statistics_prob";
    if (/negative|roman/.test(d)) return "negative_roman";
    if (/length|height|weight|capacity|ruler|temperature|measurement/.test(d)) return "measurement_units";
    if (/multipl|times_table|division|arrays/.test(d)) return "mul_div_remainder";
    if (/addition|subtraction|word_prob|mental_math|operations_large/.test(d)) return "add_sub_olympiad";
    if (/numbers_to|digit|place_value|abacus|compar|ordering|hundred_thousands|number_writing/.test(d)) return "place_value_digits";
    return "algebra_equations";
  }

  var DOMAIN = detectDomain(TOPIC_DIR);

  var DOMAIN_LABELS = {
    ordinal_queue: { zh: "排隊與空間序數奧數", en: "Ordinal & Queue Olympiad" },
    number_bonds_magic: { zh: "幻方三角與數感組合", en: "Magic Triangles & Number Bonds" },
    place_value_digits: { zh: "位值推理與數字重排", en: "Place Value & Digit Puzzles" },
    odd_even_parity: { zh: "奇偶不變量與高階數列", en: "Parity Invariants & Sequences" },
    add_sub_olympiad: { zh: "高斯巧算、移多補少與蟲食算", en: "Gauss Pairing & Cryptarithms" },
    mul_div_remainder: { zh: "帶餘除法、週期規律與速算", en: "Remainders, Cycles & Distributive Tricks" },
    order_of_ops: { zh: "24點逆向構造與括號策略", en: "Reverse Operations & Bracket Strategy" },
    primes_factors: { zh: "質因數分解、GCD/LCM 與整除性", en: "Primes, GCD/LCM & Divisibility" },
    fractions_olympiad: { zh: "分數裂項、餘數還原與比較", en: "Fraction Telescoping & Remainder Chains" },
    decimals_rounding: { zh: "小數移位方程與近似值上下界", en: "Decimal Shift & Rounding Bounds" },
    percentages_finance: { zh: "連續百分變化、逆向原價與複利", en: "Successive % Change & Financial Math" },
    ratio_proportion: { zh: "不變量比例、連比與面積比例尺", en: "Invariant Ratios & Scale Area" },
    speed_motion: { zh: "相遇追及、火車過橋與調和均速", en: "Chase, Train-Bridge & Harmonic Speed" },
    algebra_equations: { zh: "雞兔同籠、盈虧問題與代數建模", en: "Chicken-Rabbit & Algebraic Modeling" },
    time_calendar_tz: { zh: "星期同餘、鐘面夾角與跨區時間", en: "Calendar Modulo & Clock-Hand Angles" },
    shapes_angles_sym: { zh: "多邊形內角對角線與數圖形奧數", en: "Polygon Theorems & Counting Figures" },
    perimeter_area: { zh: "平移周界、等積變形與陰影面積", en: "Perimeter Shift & Composite Area" },
    circle_geometry: { zh: "圓環、半圓周界陷阱與葉形面積", en: "Annulus, Semicircle & Leaf Geometry" },
    volume_3d_nets: { zh: "染色正方體、排水法與歐拉公式", en: "Painted Cubes, Displacement & Euler" },
    measurement_units: { zh: "植樹問題、天平砝碼與單位換算", en: "Interval Trees & Optimal Weighing" },
    coordinates_compass: { zh: "格點面積、對稱變換與方位角", en: "Lattice Area, Symmetry & Bearings" },
    statistics_prob: { zh: "加權平均反推、抽屜原理與概率", en: "Weighted Mean, Pigeonhole & Probability" },
    negative_roman: { zh: "羅馬數制減法法則與有向數距離", en: "Roman Numerals & Signed Distance" }
  };

  // Generate 3 distinct tiers (1=Challenge, 2=Reverse Logic, 3=Olympiad Master) per domain
  function generateProblem(domain, tier, g) {
    var scale = Math.max(1, g);

    if (domain === "ordinal_queue") {
      if (tier === 1) {
        var L = ri(3, 6 + g * 2), R = ri(3, 6 + g * 2), ans = L + R - 1;
        var m = makeMCQ(ans, [L + R, L + R + 1, Math.abs(L - R) + 1]);
        return {
          qZh: "同學排成一列。小明從左數排第 " + L + "，從右數排第 " + R + "。這列共有多少位同學？",
          qEn: "Students stand in a line. Alex is " + ordEn(L) + " from the left and " + ordEn(R) + " from the right. How many students are there in total?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "如果直接算 " + L + " + " + R + "，小明被重複數了多少次？",
          hintEn: "If you add " + L + " + " + R + ", how many times did you count Alex?",
          expZh: "小明在左右兩邊各被數了一次，所以要減 1：" + L + " + " + R + " − 1 = " + ans + " 人。",
          expEn: "Alex was counted twice, so subtract 1: " + L + " + " + R + " − 1 = " + ans + "."
        };
      }
      if (tier === 2) {
        var rows = ri(3, 5 + g), cols = ri(4, 6 + g);
        var fromF = ri(2, rows - 1), fromB = rows - fromF + 1;
        var fromL = ri(2, cols - 1), fromR = cols - fromL + 1;
        var ans2 = rows * cols;
        var m2 = makeMCQ(ans2, [(rows + 1) * cols, rows * (cols + 1), (rows - 1) * (cols - 1)]);
        return {
          qZh: "禮堂座位排成長方形方陣。小欣從前數第 " + fromF + " 行、從後數第 " + fromB + " 行；從左數第 " + fromL + " 列、從右數第 " + fromR + " 列。方陣共有幾個座位？",
          qEn: "Seats form a rectangle. Mia is " + ordEn(fromF) + " from front, " + ordEn(fromB) + " from back, " + ordEn(fromL) + " from left, and " + ordEn(fromR) + " from right. Total seats?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "先用「前+後−1」求總行數，再用「左+右−1」求總列數！",
          hintEn: "Find total rows = front + back − 1, and total columns = left + right − 1!",
          expZh: "行數 = " + fromF + "+" + fromB + "−1 = " + rows + "；列數 = " + fromL + "+" + fromR + "−1 = " + cols + "；總座位 = " + rows + "×" + cols + " = " + ans2 + "。",
          expEn: "Rows = " + rows + ", Columns = " + cols + ", so total seats = " + rows + " × " + cols + " = " + ans2 + "."
        };
      }
      var n = ri(14, 22 + g * 3), a = ri(3, 6), b = ri(3, 6);
      // A is a-th from left, B is b-th from right, no overlap since a+b <= 12 < 14 -> between = n - a - b >= 2
      var between = n - a - b;
      var m3 = makeMCQ(between, [between + 1, between + 2, between - 1]);
      return {
        qZh: "共有 " + n + " 人排隊。甲從左數排第 " + a + "，乙從右數排第 " + b + "（甲在乙的左邊）。甲和乙「之間」隔了多少人？",
        qEn: n + " people stand in a row. A is " + ordEn(a) + " from the left and B is " + ordEn(b) + " from the right (A is left of B). How many people stand strictly BETWEEN A and B?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "從總人數減去左邊包含甲的 " + a + " 人，再減去右邊包含乙的 " + b + " 人！",
        hintEn: "Subtract the " + a + " people up to A and the " + b + " people from B to the right!",
        expZh: "甲和乙都不算在「之間」，所以中間人數 = " + n + " − " + a + " − " + b + " = " + between + " 人。",
        expEn: "Excluding both A and B, people strictly between them = " + n + " − " + a + " − " + b + " = " + between + "."
      };
    }

    if (domain === "number_bonds_magic") {
      if (tier === 1) {
        var total = ri(13, 18);
        var verts = shuffle([2, 3, 4, 5, 6]).slice(0, 3);
        var a = verts[0], b = verts[1], c = verts[2];
        var sideSum = total;
        // Magic triangle: vertices a,b,c; side sum = S -> midpoints = S-a-b, S-b-c, S-a-c; sum of all 6 = 3S - (a+b+c)
        var all6 = 3 * sideSum - (a + b + c);
        var m = makeMCQ(all6, [3 * sideSum, 3 * sideSum + a + b + c, 2 * sideSum, all6 + a]);
        return {
          qZh: "一個幻方三角形的 3 個頂點分別填上 " + a + "、" + b + "、" + c + "，每條邊上的 3 個數之和都是 " + sideSum + "。這 6 個圓圈內所有數字的總和是多少？",
          qEn: "A magic triangle has corner numbers " + a + ", " + b + ", " + c + ". Each of the 3 sides sums to " + sideSum + ". What is the sum of all 6 numbers?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "把三條邊的和加起來 (" + sideSum + " × 3)，三個頂點各被多算了幾次？",
          hintEn: "Adding all 3 sides gives 3 × " + sideSum + ", counting each corner twice!",
          expZh: "三邊總和 = 3 × " + sideSum + " = " + (3 * sideSum) + "，扣回三個重複頂點 (" + a + "+" + b + "+" + c + " = " + (a + b + c) + ")，得 " + all6 + "！",
          expEn: "3 × " + sideSum + " = " + (3 * sideSum) + "; subtract the 3 corners counted twice (" + (a + b + c) + ") → " + all6 + "."
        };
      }
      if (tier === 2) {
        var s = ri(9, 15);
        // Number of pairs (x, y) with 1 <= x < y and x + y = s -> floor((s-1)/2)
        var ans2 = Math.floor((s - 1) / 2);
        var m2 = makeMCQ(ans2, [ans2 + 1, s - 1, Math.max(1, ans2 - 1)]);
        return {
          qZh: "要把 " + s + " 拆成兩個「不同」的正整數相加（例如 2+7 與 7+2 算同一種）。共有多少種不同的拆法？",
          qEn: "In how many ways can " + s + " be written as the sum of two DIFFERENT positive integers (order doesn't matter, e.g., 2+7 = 7+2)?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "從最小的數 1 開始配對：(1, " + (s - 1) + ")、(2, " + (s - 2) + ")……注意兩數不能相等！",
          hintEn: "List systematically from 1: (1, " + (s - 1) + "), (2, " + (s - 2) + ")... stopping before the two numbers meet!",
          expZh: "較小的加數可取 1 至 " + ans2 + "，共 " + ans2 + " 組互異配對。",
          expEn: "The smaller addend ranges from 1 to " + ans2 + ", giving exactly " + ans2 + " distinct pairs."
        };
      }
      // Tier 3: 3x3 magic square center property!
      var center = ri(4, 12);
      var magicSum = center * 3;
      var m3 = makeMCQ(magicSum, [center * 2, center * 4, magicSum + 3]);
      return {
        qZh: "一個 3×3 九宮格幻方（每橫行、直行、斜線之和均相等），正中央的數字是 " + center + "。請問每條線的幻和（3 數之和）必然是多少？",
        qEn: "In any 3×3 magic square (every row, column, and diagonal has the same sum), if the center cell is " + center + ", what MUST the magic sum of each line be?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "穿過正中央的共有 4 條線（橫、直、兩斜），它們恰好覆蓋全部 9 格並多算了中央 3 次！",
        hintEn: "The 4 lines through the center cover all 9 cells while counting the center 4 times instead of 1!",
        expZh: "經典九宮格定理：4S = 3S + 3×中央 → 幻和 S = 3 × 中央數 = 3 × " + center + " = " + magicSum + "！",
        expEn: "Classic 3×3 theorem: Magic Sum = 3 × center = 3 × " + center + " = " + magicSum + "!"
      };
    }

    if (domain === "place_value_digits") {
      if (tier === 1) {
        var diff = ri(2, 7);
        var ans = diff * 9;
        var m = makeMCQ(ans, [diff * 10, diff * 11, diff * 8]);
        return {
          qZh: "一個兩位數的十位數字比個位數字大 " + diff + "。如果把它的十位和個位對調得到一個新兩位數，原數比新數大多少？",
          qEn: "A 2-digit number has tens digit " + diff + " greater than its ones digit. When its digits are reversed, how much larger is the original number than the new one?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "設兩位數為 10a + b，對調後是 10b + a，相減得 9(a − b)！",
          hintEn: "Write the number as 10a + b and reversed as 10b + a; subtract to get 9(a − b)!",
          expZh: "(10a + b) − (10b + a) = 9(a − b) = 9 × " + diff + " = " + ans + "（與具體是哪個數無關！）。",
          expEn: "(10a + b) − (10b + a) = 9(a − b) = 9 × " + diff + " = " + ans + " (always true!)."
        };
      }
      if (tier === 2) {
        var digits = shuffle([0, 2, 3, 5, 7, 8, 9]).slice(0, 3);
        if (digits.indexOf(0) === -1) digits[0] = 0;
        digits.sort(function (x, y) { return x - y; }); // [0, d1, d2]
        var maxN = digits[2] * 100 + digits[1] * 10 + digits[0];
        var minN = digits[1] * 100 + digits[0] * 10 + digits[2];
        var ans2 = maxN - minN;
        var trapMin = digits[0] * 100 + digits[1] * 10 + digits[2];
        var m2 = makeMCQ(ans2, [maxN - trapMin, ans2 + 90, Math.abs(ans2 - 9)]);
        return {
          qZh: "用數字卡 " + digits.join("、") + "（每張用一次）排成最大和最小的「三位數」（首位不能是 0）。兩者相差多少？",
          qEn: "Using cards " + digits.join(", ") + " once each, form the largest and smallest valid 3-digit numbers (no leading 0). What is their difference?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "最小三位數的百位不能放 0，應該放第二小的數字 " + digits[1] + "！",
          hintEn: "The hundreds digit cannot be 0, so the smallest 3-digit number starts with " + digits[1] + "!",
          expZh: "最大數 = " + maxN + "，最小三位數 = " + minN + "，差 = " + maxN + " − " + minN + " = " + ans2 + "。",
          expEn: "Max = " + maxN + ", Min = " + minN + ", Difference = " + maxN + " − " + minN + " = " + ans2 + "."
        };
      }
      // Tier 3: Counting how many times digit 7 appears from 1 to 100
      var targetD = ri(2, 9);
      var m3 = makeMCQ(20, [19, 18, 21]);
      return {
        qZh: "從 1 寫到 100 的所有整數中，數字「" + targetD + "」一共出現了多少次？（注意像 " + (targetD * 11) + " 要算兩次！）",
        qEn: "If you write every integer from 1 to 100, how many times does the digit '" + targetD + "' appear in total? (Note: " + (targetD * 11) + " counts twice!)",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "分開統計「個位」出現幾次，再統計「十位」出現幾次！",
        hintEn: "Count occurrences in the ones place separately from the tens place!",
        expZh: "個位出現 10 次 (" + targetD + ", 1" + targetD + ", …, 9" + targetD + ")；十位出現 10 次 (" + targetD + "0 至 " + targetD + "9)；共 10 + 10 = 20 次！",
        expEn: "10 times in the ones place + 10 times in the tens place = 20 times total!"
      };
    }

    if (domain === "odd_even_parity") {
      if (tier === 1) {
        var k = ri(5, 11) * 2 + 1; // odd count of odd numbers -> odd sum
        var m = makeBilingualMCQ(
          "單數", ["雙數", "一定是 3 的倍數", "無法確定"],
          "Odd", ["Even", "Always a multiple of 3", "Cannot be determined"]
        );
        return {
          qZh: "把 " + k + " 個任意的「單數」相加，所得的總和必定是單數還是雙數？",
          qEn: "If you add ANY " + k + " odd integers together, is the resulting sum always Odd or Even?",
          optsZh: m.optsZh, optsEn: m.optsEn, ansIdx: m.ansIdx,
          hintZh: "每 2 個單數相加會變成 1 個雙數；" + k + " 個單數兩兩配對後會剩下幾個單數？",
          hintEn: "Every pair of odd numbers sums to an even number; how many odd numbers remain unpaired?",
          expZh: "單數個單數相加，兩兩配對後必餘 1 個單數，故總和永遠是「單數」！",
          expEn: "Pairing " + (k - 1) + " odds gives an even sum, plus 1 leftover odd → always Odd!"
        };
      }
      if (tier === 2) {
        // Second-order difference sequence: a_1, +2, +4, +6, +8, +10...
        var a1 = ri(1, 5);
        var seq = [a1];
        for (var i = 1; i <= 5; i++) seq.push(seq[i - 1] + i * 2);
        var ans2 = seq[5];
        var m2 = makeMCQ(ans2, [seq[4] + 8, seq[4] + 12, seq[4] * 2]);
        return {
          qZh: "觀察二階差數列規律：" + seq.slice(0, 5).join(", ") + ", ( ? )。括號內應填什麼數？",
          qEn: "Find the next term in the second-order sequence: " + seq.slice(0, 5).join(", ") + ", ( ? )",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "計算相鄰兩項的差：+2, +4, +6, +8……下一個差是多少？",
          hintEn: "Compute consecutive differences: +2, +4, +6, +8... What is the next difference?",
          expZh: "相鄰差依次增加 2（+2, +4, +6, +8, +10），所以 " + seq[4] + " + 10 = " + ans2 + "。",
          expEn: "Differences increase by 2 each step (+2, +4, +6, +8, +10), so " + seq[4] + " + 10 = " + ans2 + "."
        };
      }
      // Tier 3: Light switch toggle parity
      var flips = ri(4, 9) * 2 + 1;
      var m3 = makeBilingualMCQ(
        "熄滅", ["亮著", "閃爍", "取決於拉的速度"],
        "Off", ["On", "Blinking", "Depends on pulling speed"]
      );
      return {
        qZh: "課室的電燈原本是「亮著」的。一位頑皮同學連續拉了開關 " + flips + " 次，最後電燈是亮著還是熄滅？",
        qEn: "A classroom light starts ON. Someone pulls the toggle switch " + flips + " times in a row. Is the light finally ON or OFF?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "拉偶數次（2, 4, 6…）會回到原本狀態；" + flips + " 是單數還是雙數？",
        hintEn: "An even number of flips returns to the original state; is " + flips + " odd or even?",
        expZh: "每拉 2 次恢復原狀（亮）；" + flips + " 是單數，相當於只拉 1 次，所以電燈變成「熄滅」！",
        expEn: "Every 2 pulls restore ON; since " + flips + " is odd, it ends in the opposite state: OFF!"
      };
    }

    if (domain === "add_sub_olympiad") {
      if (tier === 1) {
        // Transfer equalization: A gives k to B, now equal -> original diff was 2k
        var k = ri(4, 15 + g * 3), ans = k * 2;
        var m = makeMCQ(ans, [k, k * 3, k + 2]);
        return {
          qZh: "移多補少奧數：哥哥給弟弟 " + k + " 顆糖果後，兩人的糖果數量剛好一樣多。請問原本哥哥比弟弟多幾顆糖？",
          qEn: "After Leo gives Mia " + k + " candies, they have the exact same number. How many MORE candies did Leo originally have than Mia?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "小心！哥哥少了 " + k + " 顆的同時，弟弟也多了 " + k + " 顆！",
          hintEn: "Watch out! Leo lost " + k + " WHILE Mia gained " + k + "!",
          expZh: "哥哥減 " + k + " 等於弟弟加 " + k + "，故原差 = 2 × " + k + " = " + ans + " 顆！",
          expEn: "Leo − " + k + " = Mia + " + k + " ⇒ Leo − Mia = 2 × " + k + " = " + ans + "!"
        };
      }
      if (tier === 2) {
        // Gauss pairing 1 + 2 + ... + N
        var N = pick([10, 12, 16, 20, 30, 40, 50]);
        if (g <= 2) N = pick([10, 12, 16, 20]);
        var ans2 = (N * (N + 1)) / 2;
        var m2 = makeMCQ(ans2, [ans2 - N, ans2 + N, (N * N) / 2]);
        return {
          qZh: "高斯巧算：計算 1 + 2 + 3 + … + " + N + " 的總和（不用逐個硬加！）。",
          qEn: "Gauss Pairing: Compute 1 + 2 + 3 + … + " + N + " using smart pairing!",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "首尾配對：(1 + " + N + ") + (2 + " + (N - 1) + ") + … 共有多少對？",
          hintEn: "Pair first & last: (1 + " + N + ") + (2 + " + (N - 1) + ") + ... How many pairs?",
          expZh: "每對和為 " + (N + 1) + "，共有 " + N + " ÷ 2 = " + (N / 2) + " 對，總和 = " + (N + 1) + " × " + (N / 2) + " = " + ans2 + "。",
          expEn: "Each pair sums to " + (N + 1) + " across " + (N / 2) + " pairs → " + (N + 1) + " × " + (N / 2) + " = " + ans2 + "."
        };
      }
      // Tier 3: Age difference invariance
      var mult = pick([3, 4, 5]);
      var sonAge = ri(5, 11);
      var dadAge = sonAge * mult;
      var realDiff = dadAge - sonAge;
      var nowSon = ri(1, sonAge - 2);
      var nowDad = nowSon + realDiff;
      var yrs = sonAge - nowSon;
      var m3 = makeMCQ(yrs, [yrs + 2, yrs - 1, sonAge, yrs + 3]);
      return {
        qZh: "年齡差不變問題：今年爸爸 " + nowDad + " 歲，兒子 " + nowSon + " 歲。請問幾年後，爸爸的年齡剛好是兒子的 " + mult + " 倍？",
        qEn: "Age Invariance: Dad is " + nowDad + " and his son is " + nowSon + " now. In how many years will Dad be exactly " + mult + " times as old as his son?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "不管過多少年，父子年齡差永遠是 " + realDiff + " 歲！這相當於兒子的 (" + mult + " − 1) 倍。",
        hintEn: "Their age gap stays constant at " + realDiff + " years, which equals (" + mult + " − 1) × son's future age!",
        expZh: "年齡差 = " + realDiff + " 歲；當爸爸是兒子 " + mult + " 倍時，兒子年齡 = " + realDiff + " ÷ (" + mult + "−1) = " + sonAge + " 歲，需等 " + sonAge + " − " + nowSon + " = " + yrs + " 年。",
        expEn: "Gap = " + realDiff + " ⇒ son's target age = " + realDiff + " ÷ " + (mult - 1) + " = " + sonAge + ", which is " + yrs + " years from now."
      };
    }

    if (domain === "mul_div_remainder") {
      if (tier === 1) {
        var d = ri(6, 12), q = ri(7, 15);
        var maxR = d - 1;
        var maxN = d * q + maxR;
        var m = makeMCQ(maxN, [d * q + d, d * q, d * q + maxR - 1]);
        return {
          qZh: "在帶餘除法算式 □ ÷ " + d + " = " + q + " …… ☆ 中，被除數 □ 最大可以是多少？",
          qEn: "In the division □ ÷ " + d + " = " + q + " remainder ☆, what is the LARGEST possible whole number for □?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "餘數 ☆ 必須嚴格小於除數 " + d + "，所以餘數最大只能是幾？",
          hintEn: "The remainder ☆ must be strictly less than the divisor " + d + "!",
          expZh: "餘數最大是 " + d + " − 1 = " + maxR + "，因此 □ 最大 = " + d + " × " + q + " + " + maxR + " = " + maxN + "。",
          expEn: "Max remainder = " + maxR + ", so max □ = " + d + " × " + q + " + " + maxR + " = " + maxN + "."
        };
      }
      if (tier === 2) {
        // Periodic cycle problem
        var colorsZh = ["紅", "黃", "藍", "綠", "紫"];
        var colorsEn = ["Red", "Yellow", "Blue", "Green", "Purple"];
        var period = pick([4, 5]);
        var pos = ri(35, 99);
        var rem = pos % period;
        var idx = rem === 0 ? period - 1 : rem - 1;
        var wZh = [], wEn = [];
        for (var i = 0; i < period; i++) {
          if (i !== idx) {
            wZh.push(colorsZh[i] + "色");
            wEn.push(colorsEn[i]);
          }
        }
        var mc = makeBilingualMCQ(colorsZh[idx] + "色", wZh, colorsEn[idx], wEn);
        return {
          qZh: "週期規律：彩燈按「" + colorsZh.slice(0, period).join("、") + "」每 " + period + " 盞一組重複排列。第 " + pos + " 盞彩燈是什麼顏色？",
          qEn: "Periodic Cycle: Beads repeat in order [" + colorsEn.slice(0, period).join(", ") + "] (period " + period + "). What color is bead #" + pos + "?",
          optsZh: mc.optsZh, optsEn: mc.optsEn, ansIdx: mc.ansIdx,
          hintZh: "計算 " + pos + " ÷ " + period + " 的餘數！（若餘數為 0 代表剛好是一組的最後一盞）",
          hintEn: "Find the remainder of " + pos + " ÷ " + period + " (remainder 0 means the last bead in the cycle)!",
          expZh: pos + " ÷ " + period + " = " + Math.floor(pos / period) + " 組餘 " + rem + "，對應一組中第 " + (idx + 1) + " 個顏色：" + colorsZh[idx] + "色。",
          expEn: pos + " ÷ " + period + " leaves remainder " + rem + " → position " + (idx + 1) + " in the cycle: " + colorsEn[idx] + "."
        };
      }
      // Tier 3: Distributive smart calculation
      var a = ri(12, 48), b = pick([99, 101]);
      var ans3 = a * b;
      var m3 = makeMCQ(ans3, [a * 100, ans3 + a, ans3 - a]);
      return {
        qZh: "分配律速算：不用直式，心算 " + a + " × " + b + " = ？",
        qEn: "Distributive Trick: Mentally compute " + a + " × " + b + " without long multiplication!",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "把 " + b + " 改寫成 (100 " + (b === 99 ? "− 1" : "+ 1") + ") 再用乘法分配律！",
        hintEn: "Rewrite " + b + " as (100 " + (b === 99 ? "− 1" : "+ 1") + ") and distribute!",
        expZh: a + " × (100 " + (b === 99 ? "− 1" : "+ 1") + ") = " + (a * 100) + (b === 99 ? " − " : " + ") + a + " = " + ans3 + "。",
        expEn: a + " × 100 " + (b === 99 ? "− " : "+ ") + a + " = " + ans3 + "."
      };
    }

    if (domain === "order_of_ops") {
      if (tier === 1) {
        var a = ri(4, 12), b = ri(2, 6), c = ri(3, 8);
        var right = a + b * c;
        var trap = (a + b) * c;
        var m = makeMCQ(right, [trap, right + b, right - c]);
        return {
          qZh: "先乘除後加減陷阱：計算 " + a + " + " + b + " × " + c + "（比較加括號後的差異！）。",
          qEn: "Order of Operations: Evaluate " + a + " + " + b + " × " + c + " carefully!",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "先算乘法 " + b + " × " + c + "，最後才加上 " + a + "。",
          hintEn: "Multiply " + b + " × " + c + " first, then add " + a + ".",
          expZh: b + " × " + c + " = " + (b * c) + "，再加 " + a + " 得 " + right + "（若誤先加則會算出錯誤的 " + trap + "）。",
          expEn: b + " × " + c + " = " + (b * c) + ", plus " + a + " = " + right + " (left-to-right trap gives " + trap + ")."
        };
      }
      if (tier === 2) {
        // Reverse missing number in bracketed expression: (x + a) * b - c = target
        var x = ri(4, 14), a2 = ri(3, 9), b2 = ri(3, 6), c2 = ri(5, 15);
        var target = (x + a2) * b2 - c2;
        var m2 = makeMCQ(x, [x + 1, x - 1, x + 2]);
        return {
          qZh: "逆向還原方程：如果 ( ★ + " + a2 + " ) × " + b2 + " − " + c2 + " = " + target + "，那麼 ★ 是多少？",
          qEn: "Reverse Operations: If ( ★ + " + a2 + " ) × " + b2 + " − " + c2 + " = " + target + ", find ★.",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "從結果 " + target + " 倒推：先加 " + c2 + "，再除以 " + b2 + "，最後減 " + a2 + "！",
          hintEn: "Work backwards from " + target + ": add " + c2 + ", divide by " + b2 + ", subtract " + a2 + "!",
          expZh: "(" + target + " + " + c2 + ") ÷ " + b2 + " − " + a2 + " = " + ((target + c2) / b2) + " − " + a2 + " = " + x + "。",
          expEn: "(" + target + " + " + c2 + ") ÷ " + b2 + " − " + a2 + " = " + x + "."
        };
      }
      // Tier 3: Classic 24-Point Puzzle!
      var puzzles24 = [
        { cards: "3, 3, 8, 8", ans: "8 ÷ (3 − 8 ÷ 3)", w: ["8 × 3 − 8 + 3", "(8 + 8) × 3 ÷ 3", "8 × (3 + 3) ÷ 8"], expZh: "經典奧數 24 點：3 − 8/3 = 1/3，8 ÷ (1/3) = 24！", expEn: "Classic 24-point: 3 − 8/3 = 1/3, then 8 ÷ (1/3) = 24!" },
        { cards: "1, 5, 5, 5", ans: "5 × (5 − 1 ÷ 5)", w: ["5 × 5 − 5 + 1", "(5 + 5) × 5 ÷ 1", "5 × (5 − 1) + 5"], expZh: "利用分數：5 − 1/5 = 24/5，再乘 5 剛好得 24！", expEn: "Use fractions: 5 − 1/5 = 24/5, times 5 equals 24!" },
        { cards: "1, 3, 4, 6", ans: "6 ÷ (1 − 3 ÷ 4)", w: ["6 × 4 − 3 + 1", "(6 + 4) × 3 − 1", "4 × (6 − 3) + 1"], expZh: "利用分數：1 − 3/4 = 1/4，6 ÷ (1/4) = 24！", expEn: "Use fractions: 1 − 3/4 = 1/4, then 6 ÷ (1/4) = 24!" }
      ];
      var p24 = pick(puzzles24);
      var m3 = makeMCQ(p24.ans, p24.w);
      return {
        qZh: "🏆 奧數 24 點挑戰：用數字 [" + p24.cards + "] 各一次（可用分數與括號），哪條算式剛好等於 24？",
        qEn: "🏆 Olympiad 24-Point Challenge: Using [" + p24.cards + "] once each, which expression equals exactly 24?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "跳出整數框框！試試用「除以分數」創造 24！",
        hintEn: "Think beyond whole numbers — try dividing by or multiplying with a fraction!",
        expZh: p24.expZh,
        expEn: p24.expEn
      };
    }

    if (domain === "primes_factors") {
      if (tier === 1) {
        var a = pick([12, 15, 18, 20]), b = pick([18, 24, 30, 28]);
        if (a === b) b += 6;
        var L = lcm(a, b);
        var m = makeMCQ(L, [a * b, gcd(a, b), Math.round(L / 2), L * 2, a + b]);
        return {
          qZh: "兩盞燈塔分別每 " + a + " 秒和每 " + b + " 秒閃一次。如果晚上 8:00 同時閃亮，最少經過多少秒會「再次同時閃亮」？",
          qEn: "Two lighthouses flash every " + a + "s and " + b + "s. If they flash together at 8:00 PM, after how many seconds will they next flash together?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "求兩個週期的最小公倍數 LCM(" + a + ", " + b + ")！",
          hintEn: "Find the Least Common Multiple LCM(" + a + ", " + b + ")!",
          expZh: "GCD(" + a + "," + b + ") = " + gcd(a, b) + "，LCM = " + a + "×" + b + "÷" + gcd(a, b) + " = " + L + " 秒。",
          expEn: "LCM(" + a + ", " + b + ") = (" + a + "×" + b + ") ÷ " + gcd(a, b) + " = " + L + " seconds."
        };
      }
      if (tier === 2) {
        // Divisibility by 9 missing digit
        var d1 = ri(2, 8), d2 = ri(1, 7), d3 = ri(1, 8);
        var sum3 = d1 + d2 + d3;
        var x = (9 - (sum3 % 9)) % 9;
        if (x === 0) x = 9;
        var m2 = makeMCQ(x, [((x + 1) % 9) + 1, ((x + 2) % 9) + 1, ((x + 5) % 9) + 1]);
        return {
          qZh: "整除性推理：四位數 " + d1 + "□" + d2 + d3 + " 能被 9 整除（□ 為 1 至 9 的數字）。□ 必定是多少？",
          qEn: "Divisibility Deduction: The 4-digit number " + d1 + "□" + d2 + d3 + " is divisible by 9 (□ is 1–9). What must □ be?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "9 的整除判別法：各位數字之和必須是 9 的倍數！",
          hintEn: "Divisibility rule for 9: the sum of all digits must be a multiple of 9!",
          expZh: d1 + " + " + d2 + " + " + d3 + " = " + sum3 + "，加上 □ 需成 9 的倍數，故 □ = " + x + "（總和 = " + (sum3 + x) + "）。",
          expEn: d1 + " + " + d2 + " + " + d3 + " = " + sum3 + "; to reach a multiple of 9, □ = " + x + "."
        };
      }
      // Tier 3: Number of divisors via prime factorization!
      var cases = [
        { n: 36, f: "2² × 3²", ans: 9, w: [6, 8, 12] },
        { n: 48, f: "2⁴ × 3¹", ans: 10, w: [8, 12, 6] },
        { n: 60, f: "2² × 3¹ × 5¹", ans: 12, w: [8, 10, 16] },
        { n: 72, f: "2³ × 3²", ans: 12, w: [9, 10, 14] }
      ];
      var cs = pick(cases);
      var m3 = makeMCQ(cs.ans, cs.w);
      return {
        qZh: "質因數分解定理：整數 " + cs.n + " 共有多少個不同的正因數？（提示：先分解質因數！）",
        qEn: "Prime Factorization Theorem: How many positive divisors does " + cs.n + " have in total?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "寫成質因數次方乘積 " + cs.f + "，把每個指數加 1 再相乘！",
        hintEn: "Write " + cs.n + " = " + cs.f + ", add 1 to each exponent, and multiply!",
        expZh: cs.n + " = " + cs.f + "，因數個數定理將各指數加 1 相乘得 " + cs.ans + " 個正因數！",
        expEn: cs.n + " = " + cs.f + " ⇒ multiplying (exponent + 1) gives " + cs.ans + " divisors!"
      };
    }

    if (domain === "fractions_olympiad") {
      if (tier === 1) {
        // Remainder of remainder word problem
        var total = pick([36, 48, 60, 72]);
        var rem1 = (total * 2) / 3; // read 1/3, left 2/3
        var left = rem1 / 2; // read 1/2 of remainder (= total/3)
        var m = makeMCQ(left, [total / 6, total / 2, rem1]);
        return {
          qZh: "一本書共 " + total + " 頁。小敏第一天看了全書的 1/3，第二天看了「餘下」的 1/2。還剩多少頁未看？",
          qEn: "A book has " + total + " pages. Amy reads 1/3 on Day 1, then 1/2 of the REMAINING pages on Day 2. How many pages are left?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "注意「餘下的 1/2」不是全書的 1/2！第一天後還剩全書的 2/3。",
          hintEn: "Day 2 is 1/2 of the REMAINDER (2/3 of the book), not 1/2 of the whole book!",
          expZh: "第一天剩 " + total + " × 2/3 = " + rem1 + " 頁；第二天看一半後剩 " + rem1 + " ÷ 2 = " + left + " 頁。",
          expEn: "After Day 1: " + rem1 + " pages left. After reading half of that: " + left + " pages remain."
        };
      }
      if (tier === 2) {
        // Reverse fraction: after spending 1/4 and 1/3 of original, $R left
        var units = 12; // 1 - 1/4 - 1/3 = 5/12
        var mult = ri(3, 9);
        var orig = units * mult;
        var leftMoney = 5 * mult;
        var m2 = makeMCQ("$" + orig, ["$" + (leftMoney * 2), "$" + (leftMoney * 3), "$" + (orig + 12)]);
        return {
          qZh: "逆向分數：志明用去零用錢的 1/4 買書，又用去「原有」零用錢的 1/3 買文具，最後剩下 $" + leftMoney + "。他原本有多少元？",
          qEn: "Reverse Fractions: Ben spent 1/4 of his money on books and 1/3 of his ORIGINAL money on pens, leaving $" + leftMoney + ". How much did he start with?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "剩下佔原有的幾分之幾？1 − 1/4 − 1/3 = 5/12！",
          hintEn: "What fraction remains? 1 − 1/4 − 1/3 = 5/12!",
          expZh: "剩下的 5/12 對應 $" + leftMoney + "，故原有 = " + leftMoney + " ÷ (5/12) = $" + orig + "。",
          expEn: "5/12 of original = $" + leftMoney + " ⇒ original = " + leftMoney + " × 12 ÷ 5 = $" + orig + "."
        };
      }
      // Tier 3: Telescoping unit fractions 1/(1*2) + 1/(2*3) + ... + 1/(n*(n+1)) = n/(n+1)
      var n = pick([6, 8, 9, 10, 12]);
      var ansStr = n + "/" + (n + 1);
      var m3 = makeMCQ(ansStr, [(n - 1) + "/" + n, "1/" + (n + 1), (n + 1) + "/" + (n + 2)]);
      return {
        qZh: "🏆 奧數裂項相消：計算 1/(1×2) + 1/(2×3) + 1/(3×4) + … + 1/(" + n + "×" + (n + 1) + ") = ？",
        qEn: "🏆 Telescoping Series: Evaluate 1/(1×2) + 1/(2×3) + 1/(3×4) + … + 1/(" + n + "×" + (n + 1) + ").",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "把每一項拆成差：1/(k(k+1)) = 1/k − 1/(k+1)，看看中間項發生了什麼！",
        hintEn: "Rewrite each term as 1/k − 1/(k+1) and watch the middle terms cancel out!",
        expZh: "(1 − 1/2) + (1/2 − 1/3) + … + (1/" + n + " − 1/" + (n + 1) + ") = 1 − 1/" + (n + 1) + " = " + ansStr + "！",
        expEn: "All interior fractions cancel: 1 − 1/" + (n + 1) + " = " + ansStr + "!"
      };
    }

    if (domain === "decimals_rounding") {
      if (tier === 1) {
        // Decimal point shift: x * 10 - x = 9x = diff
        var tenths = ri(12, 68);
        if (tenths % 10 === 0) tenths += 3;
        var orig = Number((tenths / 10).toFixed(1));
        var diff = Number((orig * 9).toFixed(1));
        var m = makeMCQ(orig, [Number((diff / 10).toFixed(1)), Number((orig * 10).toFixed(1)), Number((orig + 0.9).toFixed(1))]);
        return {
          qZh: "把一個小數的小數點向右移動一位後，新數比原數大了 " + diff + "。原數是多少？",
          qEn: "Shifting a decimal's point one place to the right increases its value by " + diff + ". What was the original decimal?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "向右移一位等於原數的 10 倍，所以比原數多了 (10 − 1) = 9 倍！",
          hintEn: "Moving the decimal right multiplies by 10, so the increase equals 9 times the original number!",
          expZh: "10x − x = 9x = " + diff + " ⇒ x = " + diff + " ÷ 9 = " + orig + "。",
          expEn: "9x = " + diff + " ⇒ x = " + diff + " ÷ 9 = " + orig + "."
        };
      }
      if (tier === 2) {
        var rounded = ri(2, 9) + "." + ri(1, 8);
        var rNum = parseFloat(rounded);
        var max2dp = (rNum + 0.04).toFixed(2);
        var min2dp = (rNum - 0.05).toFixed(2);
        var m2 = makeMCQ(max2dp, [(rNum + 0.05).toFixed(2), (rNum + 0.09).toFixed(2), min2dp]);
        return {
          qZh: "逆向四捨五入：一個兩位小數四捨五入至十分位後是 " + rounded + "。這個兩位小數「最大」可能是多少？",
          qEn: "Reverse Rounding: A 2-decimal-place number rounds to " + rounded + " at the tenths place. What is its MAXIMUM possible value?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "要「四捨」不被進位，百分位最大只能是 4！",
          hintEn: "To round down without carrying up, the hundredths digit can be at most 4!",
          expZh: "範圍是 [" + min2dp + ", " + max2dp + "]，因此最大兩位小數是 " + max2dp + "（若為 " + (rNum + 0.05).toFixed(2) + " 則會五入進位）。",
          expEn: "Valid 2-d.p. range is [" + min2dp + ", " + max2dp + "], so maximum is " + max2dp + "."
        };
      }
      // Tier 3: Repeating decimal to fraction
      var d = pick([1, 2, 4, 5, 7, 8]);
      var rep = "0." + d + d + d + "…";
      var ansStr = d + "/9";
      var m3 = makeMCQ(ansStr, [d + "/10", d + "/99", d === 1 ? "1/8" : "1/" + d]);
      return {
        qZh: "無限循環小數轉分數：0." + d + "̇（即 " + rep + "）精確等於哪個最簡分數？",
        qEn: "Repeating Decimal to Fraction: What exact fraction equals " + rep + "?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "設 x = " + rep + "，算出 10x − x 看看小數部分怎樣完全消掉！",
        hintEn: "Let x = " + rep + " and compute 10x − x to cancel the repeating tail!",
        expZh: "10x = " + d + "." + d + d + "…，10x − x = 9x = " + d + " ⇒ x = " + ansStr + "！",
        expEn: "10x − x = 9x = " + d + " ⇒ x = " + ansStr + "!"
      };
    }

    if (domain === "percentages_finance") {
      if (tier === 1) {
        // Successive +p% then -p% trap!
        var p = pick([10, 20, 25, 30]);
        var netPct = (p * p) / 100;
        var m = makeBilingualMCQ(
          "減少 " + netPct + "%",
          ["不變（0%）", "增加 " + netPct + "%", "減少 " + p + "%"],
          "Decrease by " + netPct + "%",
          ["No change (0%)", "Increase by " + netPct + "%", "Decrease by " + p + "%"]
        );
        return {
          qZh: "連續百分數陷阱：一件商品先加價 " + p + "%，再按新價減價 " + p + "%。最終售價比原價有何變化？",
          qEn: "Successive % Trap: An item's price rises by " + p + "%, then drops by " + p + "%. What is the net change from the original price?",
          optsZh: m.optsZh, optsEn: m.optsEn, ansIdx: m.ansIdx,
          hintZh: "設原價為 $100：加價後變 $" + (100 + p) + "，再扣減這個較大基數的 " + p + "%！",
          hintEn: "Test with $100: it rises to $" + (100 + p) + ", then loses " + p + "% of that LARGER base!",
          expZh: "(1 + " + p + "%) × (1 − " + p + "%) = 1 − (" + p + "%)² = " + (100 - netPct) + "%，淨「減少 " + netPct + "%」！",
          expEn: "(1 + " + p / 100 + ")(1 − " + p / 100 + ") = " + (1 - netPct / 100).toFixed(2) + " → net drop of " + netPct + "%!"
        };
      }
      if (tier === 2) {
        // Reverse discount: sold at 80% for $S, find original
        var disc = pick([20, 25, 30]);
        var zheMap = { 20: "八折", 25: "七五折", 30: "七折" };
        var orig = pick([160, 200, 240, 300, 400]);
        var sale = Math.round((orig * (100 - disc)) / 100);
        var trap = Math.round(sale * (1 + disc / 100));
        var m2 = makeMCQ("$" + orig, ["$" + trap, "$" + (orig + 20), "$" + (sale + disc), "$" + (orig - 20)]);
        return {
          qZh: "逆向折扣問題：某書包減價 " + disc + "%（即" + zheMap[disc] + "）後售價為 $" + sale + "。請問原價是多少？",
          qEn: "Reverse Discount: After a " + disc + "% discount, a backpack costs $" + sale + ". What was its ORIGINAL price?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "切忌把 $" + sale + " 直接加 " + disc + "%！$" + sale + " 是原價的 " + (100 - disc) + "%。",
          hintEn: "Don't add " + disc + "% to $" + sale + "! Instead, $" + sale + " is " + (100 - disc) + "% of the original price.",
          expZh: "原價 = $" + sale + " ÷ " + ((100 - disc) / 100) + " = $" + orig + "。",
          expEn: "Original = $" + sale + " ÷ " + ((100 - disc) / 100) + " = $" + orig + "."
        };
      }
      // Tier 3: Compound interest vs Simple interest over 2 years
      var P = 1000, r = 10;
      var diffCI = 10; // 1000*(1.1^2) - 1200 = 1210 - 1200 = 10
      var multP = pick([1, 2, 5]);
      var princ = P * multP, ans3 = diffCI * multP;
      var m3 = makeMCQ("$" + ans3, ["$0", "$" + (ans3 * 2), "$" + (ans3 * 10)]);
      return {
        qZh: "複利 vs 單利：存入 $" + princ + "，年利率 10%，存期 2 年。「複利（利疊利）」比「單利」多賺多少利息？",
        qEn: "Compound vs Simple Interest: Deposit $" + princ + " at 10% p.a. for 2 years. How much MORE does compound interest earn than simple interest?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "第二年複利多出來的部分，正好是「第一年利息」再生出的 10% 利息！",
        hintEn: "The extra profit in Year 2 is simply 10% interest earned on Year 1's interest!",
        expZh: "第一年利息 = $" + Math.round(princ * 0.1) + "，第二年這筆利息再生 10% = $" + ans3 + "（複利總額 $" + Math.round(princ * 1.21) + "，單利總額 $" + Math.round(princ * 1.2) + "）。",
        expEn: "Year 1 interest = $" + Math.round(princ * 0.1) + "; 10% on that in Year 2 = $" + ans3 + " extra!"
      };
    }

    if (domain === "ratio_proportion") {
      if (tier === 1) {
        // Continued ratio A:B = 2:3, B:C = 4:5 -> A:B:C = 8:12:15
        var c1 = pick([
          { ab: "2 : 3", bc: "4 : 5", ans: "8 : 12 : 15", w: ["2 : 7 : 5", "6 : 12 : 15", "8 : 12 : 10"], mid: 12 },
          { ab: "3 : 4", bc: "6 : 5", ans: "9 : 12 : 10", w: ["3 : 10 : 5", "18 : 24 : 25", "9 : 12 : 15"], mid: 12 },
          { ab: "5 : 2", bc: "3 : 4", ans: "15 : 6 : 8", w: ["5 : 5 : 4", "10 : 6 : 8", "15 : 6 : 12"], mid: 6 }
        ]);
        var m = makeMCQ(c1.ans, c1.w);
        return {
          qZh: "連比化簡：已知 A : B = " + c1.ab + "，且 B : C = " + c1.bc + "。求最簡連比 A : B : C。",
          qEn: "Continued Ratio: Given A : B = " + c1.ab + " and B : C = " + c1.bc + ", find the simplest ratio A : B : C.",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "找出中間量 B 的最小公倍數（" + c1.mid + "），再同步擴分兩組比例！",
          hintEn: "Match the shared middle term B using its LCM (" + c1.mid + ")!",
          expZh: "把 B 統一為 " + c1.mid + " 後合併，得 A : B : C = " + c1.ans + "。",
          expEn: "Scaling both ratios so B = " + c1.mid + " yields A : B : C = " + c1.ans + "."
        };
      }
      if (tier === 2) {
        // Constant sum transfer: A:B = 3:2 -> A gives k to B -> A:B = 1:1 (diff of shares = 1/10 of total)
        var k = ri(4, 15);
        var total = k * 10; // A=6k, B=4k -> give k -> 5k:5k
        var m2 = makeMCQ("$" + total, ["$" + (k * 5), "$" + (k * 6), "$" + (k * 12)]);
        return {
          qZh: "總和不變比例：甲乙兩人的儲蓄比是 3 : 2。甲給乙 $" + k + " 後，兩人儲蓄剛好變成 1 : 1。兩人共有多少元？",
          qEn: "Constant-Sum Ratio: A and B have savings in ratio 3 : 2. After A gives B $" + k + ", the ratio becomes 1 : 1. What is their combined total?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "總份數統一成 10 份：原本 6 : 4，後來 5 : 5。甲減少的 1 份就是 $" + k + "！",
          hintEn: "Write both ratios out of 10 parts: 6:4 becomes 5:5, so 1 part = $" + k + "!",
          expZh: "3:2 = 6:4，1:1 = 5:5；甲轉移了 1 份 = $" + k + "，故總額 10 份 = $" + total + "。",
          expEn: "6:4 → 5:5 transfers 1 part = $" + k + ", so 10 parts = $" + total + "."
        };
      }
      // Tier 3: Map scale AREA trap (1 : k linear -> 1 : k^2 area!)
      var kScale = pick([200, 500, 1000]);
      var mapArea = ri(3, 8); // cm^2
      // real area in m^2 = mapArea * (kScale/100)^2
      var realM2 = mapArea * (kScale / 100) * (kScale / 100);
      var trapLinear = mapArea * (kScale / 100);
      var m3 = makeMCQ(realM2 + " m²", [trapLinear + " m²", (realM2 * 2) + " m²", (realM2 * 10) + " m²", (trapLinear * 2) + " m²"]);
      return {
        qZh: "比例尺面積陷阱：地圖比例尺為 1 : " + kScale + "，一個公園在地圖上的面積是 " + mapArea + " cm²。公園的實際面積是多少 m²？",
        qEn: "Map Scale Area Trap: On a 1 : " + kScale + " map, a park has area " + mapArea + " cm². What is its REAL area in m²?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "1 cm 代表 " + (kScale / 100) + " m，那麼 1 cm² 代表幾多個 m²？（面積要平方！）",
        hintEn: "1 cm represents " + (kScale / 100) + " m, so 1 cm² represents (" + (kScale / 100) + ")² m²!",
        expZh: "長度比 1 : " + (kScale / 100) + " m ⇒ 面積比 1 cm² : " + ((kScale / 100) * (kScale / 100)) + " m²；" + mapArea + " × " + ((kScale / 100) * (kScale / 100)) + " = " + realM2 + " m²。",
        expEn: "Area scales by the square: " + mapArea + " × " + (kScale / 100) + "² = " + realM2 + " m²."
      };
    }

    if (domain === "speed_motion") {
      if (tier === 1) {
        // Harmonic mean round-trip speed trap!
        var pairs = [
          { v1: 60, v2: 40, avg: 48, trap: 50 },
          { v1: 60, v2: 30, avg: 40, trap: 45 },
          { v1: 90, v2: 60, avg: 72, trap: 75 }
        ];
        var pr = pick(pairs);
        var m = makeMCQ(pr.avg + " km/h", [pr.trap + " km/h", (pr.avg - 4) + " km/h", (pr.v2 + 2) + " km/h"]);
        return {
          qZh: "平均速率經典陷阱：汽車上山速率 " + pr.v2 + " km/h，沿原路下山速率 " + pr.v1 + " km/h。全程的平均速率是多少？",
          qEn: "Average Speed Trap: A car drives uphill at " + pr.v2 + " km/h and returns the same distance downhill at " + pr.v1 + " km/h. What is the round-trip average speed?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "絕對不是 (" + pr.v1 + "+" + pr.v2 + ")÷2！因為上山花的時間較長。設單程距離為 LCM(" + pr.v1 + "," + pr.v2 + ")！",
          hintEn: "Never average the speeds directly! Uphill takes longer. Pick a convenient 1-way distance like " + lcm(pr.v1, pr.v2) + " km!",
          expZh: "設單程 " + lcm(pr.v1, pr.v2) + " km：總距離 ÷ 總時間 = 2×" + pr.v1 + "×" + pr.v2 + " ÷ (" + pr.v1 + "+" + pr.v2 + ") = " + pr.avg + " km/h（調和平均數）！",
          expEn: "Total Distance ÷ Total Time = 2·v₁·v₂/(v₁+v₂) = " + pr.avg + " km/h (NOT " + pr.trap + " km/h)!"
        };
      }
      if (tier === 2) {
        // Train crossing bridge
        var Ltrain = pick([120, 150, 180, 200]), Lbridge = pick([280, 350, 420, 500]);
        var v = pick([20, 25]); // m/s
        var tot = Ltrain + Lbridge;
        // Adjust Lbridge so tot is divisible by v
        Lbridge = Math.ceil(Lbridge / v) * v - (Ltrain % v);
        tot = Ltrain + Lbridge;
        var t = tot / v;
        var trapT = Math.round(Lbridge / v);
        if (trapT === t) trapT = Math.max(2, t - 2);
        var m2 = makeBilingualMCQ(
          t + " 秒",
          [trapT + " 秒", (t + 5) + " 秒", Math.max(2, t - 4) + " 秒"],
          t + " s",
          [trapT + " s", (t + 5) + " s", Math.max(2, t - 4) + " s"]
        );
        return {
          qZh: "火車過橋問題：一列長 " + Ltrain + " m 的高鐵以 " + v + " m/s 的速率行駛，從車頭上橋到「車尾完全離開」一座長 " + Lbridge + " m 的大橋，共需多少秒？",
          qEn: "Train & Bridge: A " + Ltrain + " m train moves at " + v + " m/s. How long from the front entering a " + Lbridge + " m bridge until the TAIL fully exits?",
          optsZh: m2.optsZh, optsEn: m2.optsEn, ansIdx: m2.ansIdx,
          hintZh: "從車頭進橋到車尾出橋，車頭總共行駛了「橋長 + 車長」！",
          hintEn: "Total distance traveled = bridge length + train length!",
          expZh: "總路程 = " + Lbridge + " + " + Ltrain + " = " + tot + " m；時間 = " + tot + " ÷ " + v + " = " + t + " 秒。",
          expEn: "Total distance = " + Lbridge + " + " + Ltrain + " = " + tot + " m; Time = " + tot + " ÷ " + v + " = " + t + " s."
        };
      }
      // Tier 3: Catch-up chase
      var vSlow = ri(4, 7), vFast = vSlow + ri(2, 4), headStart = (vFast - vSlow) * ri(4, 9);
      var tCatch = headStart / (vFast - vSlow);
      var trapC = Math.round(headStart / vFast);
      if (trapC === tCatch) trapC = tCatch + 1;
      var m3 = makeBilingualMCQ(
        tCatch + " 分鐘",
        [trapC + " 分鐘", (tCatch + 3) + " 分鐘", (tCatch * 2) + " 分鐘"],
        tCatch + " min",
        [trapC + " min", (tCatch + 3) + " min", (tCatch * 2) + " min"]
      );
      return {
        qZh: "追及問題：弟弟先跑出 " + headStart + " 米，速率 " + vSlow + " m/分；哥哥在後面以 " + vFast + " m/分追趕。幾分鐘後哥哥剛好追上弟弟？",
        qEn: "Catch-Up Problem: Sam has a " + headStart + " m head start running at " + vSlow + " m/min. Alex chases at " + vFast + " m/min. In how many minutes does Alex catch Sam?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "哥哥每分鐘縮短兩人之間的距離 (" + vFast + " − " + vSlow + ") = " + (vFast - vSlow) + " 米！",
        hintEn: "Relative closing speed = " + vFast + " − " + vSlow + " = " + (vFast - vSlow) + " m/min!",
        expZh: "追及時間 = 距離差 ÷ 速度差 = " + headStart + " ÷ (" + vFast + " − " + vSlow + ") = " + tCatch + " 分鐘。",
        expEn: "Time = Head Start ÷ Relative Speed = " + headStart + " ÷ " + (vFast - vSlow) + " = " + tCatch + " min."
      };
    }

    if (domain === "algebra_equations") {
      if (tier === 1) {
        // Chicken & Rabbit (雞兔同籠)
        var chickens = ri(4, 12), rabbits = ri(3, 10);
        var heads = chickens + rabbits;
        var legs = chickens * 2 + rabbits * 4;
        var m = makeMCQ(rabbits, [chickens, rabbits + 2, Math.max(1, rabbits - 2), rabbits + 1, rabbits + 3]);
        return {
          qZh: "經典雞兔同籠：籠內共有雞和兔 " + heads + " 隻，數一數共有 " + legs + " 條腿。籠內有多少隻「兔」？",
          qEn: "Chicken & Rabbit: A cage holds " + heads + " chickens and rabbits with " + legs + " legs total. How many RABBITS are there?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "假設法：假設 " + heads + " 隻全是雞，應有 " + (heads * 2) + " 條腿；每把 1 隻雞換成兔，腿數多 2 條！",
          hintEn: "Assume all " + heads + " are chickens (" + (heads * 2) + " legs). Each rabbit adds 2 extra legs!",
          expZh: "多出的腿 = " + legs + " − 2×" + heads + " = " + (legs - 2 * heads) + "；兔數 = " + (legs - 2 * heads) + " ÷ 2 = " + rabbits + " 隻。",
          expEn: "Extra legs = " + (legs - 2 * heads) + " ⇒ Rabbits = " + (legs - 2 * heads) + " ÷ 2 = " + rabbits + "."
        };
      }
      if (tier === 2) {
        // Surplus & Deficit (盈虧問題)
        var kids = ri(6, 14);
        var a = ri(3, 5), b = a + 2;
        var surplus = ri(4, 10);
        var candies = kids * a + surplus;
        var deficit = kids * b - candies;
        var m2 = makeMCQ(kids, [kids + 2, kids - 1, surplus + deficit]);
        return {
          qZh: "盈虧問題：老師分糖給學生。每人分 " + a + " 顆則多出 " + surplus + " 顆；若每人改分 " + b + " 顆則還缺 " + deficit + " 顆。共有多少位學生？",
          qEn: "Surplus & Deficit: Giving " + a + " candies per student leaves " + surplus + " extra; giving " + b + " per student is short by " + deficit + ". How many students?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "從「多 " + surplus + "」變成「缺 " + deficit + "」，總共多需要了 (" + surplus + " + " + deficit + ") 顆糖，而每人多拿 (" + b + " − " + a + ") 顆！",
          hintEn: "Going from +" + surplus + " to −" + deficit + " requires (" + surplus + " + " + deficit + ") more candies, at (" + b + " − " + a + ") extra per student!",
          expZh: "人數 = (盈 + 虧) ÷ 分配差 = (" + surplus + " + " + deficit + ") ÷ (" + b + " − " + a + ") = " + kids + " 位學生（總糖數 " + candies + " 顆）。",
          expEn: "Students = (" + surplus + " + " + deficit + ") ÷ (" + b + " − " + a + ") = " + kids + "."
        };
      }
      // Tier 3: Substitution system A + B = S, A + 3B = T
      var B = ri(5, 14), A = ri(6, 18);
      if (A === B) A += 2;
      var S = A + B, T = A + 3 * B;
      var m3 = makeMCQ(A, [B, A + B, Math.abs(A - B), A + 2, A - 2]);
      return {
        qZh: "代數消元推理：已知 ★ + ▲ = " + S + "，且 ★ + ▲ + ▲ + ▲ = " + T + "。求 ★ 的值。",
        qEn: "Algebraic Elimination: If ★ + ▲ = " + S + " and ★ + ▲ + ▲ + ▲ = " + T + ", find ★.",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "把第一式整個代入第二式：(" + S + ") + 2▲ = " + T + "！",
        hintEn: "Substitute (★ + ▲ = " + S + ") directly into the second equation!",
        expZh: "2▲ = " + T + " − " + S + " = " + (2 * B) + " ⇒ ▲ = " + B + "，所以 ★ = " + S + " − " + B + " = " + A + "。",
        expEn: "2▲ = " + (T - S) + " ⇒ ▲ = " + B + ", so ★ = " + S + " − " + B + " = " + A + "."
      };
    }

    if (domain === "time_calendar_tz") {
      if (tier === 1) {
        // Modulo-7 calendar
        var daysZh = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
        var daysEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        var start = ri(0, 6), addD = pick([50, 100, 120, 365]);
        var end = (start + addD) % 7;
        var wZh = [1, 2, 4].map(function (o) { return daysZh[(end + o) % 7]; });
        var wEn = [1, 2, 4].map(function (o) { return daysEn[(end + o) % 7]; });
        var m = makeBilingualMCQ(daysZh[end], wZh, daysEn[end], wEn);
        return {
          qZh: "星期同餘奧數：如果今天是 " + daysZh[start] + "，那麼 " + addD + " 天後是星期幾？",
          qEn: "Calendar Modulo: If today is " + daysEn[start] + ", what day of the week will it be " + addD + " days from now?",
          optsZh: m.optsZh, optsEn: m.optsEn, ansIdx: m.ansIdx,
          hintZh: "每 7 天循環一次！計算 " + addD + " ÷ 7 的餘數！",
          hintEn: "Days repeat every 7 days — find the remainder of " + addD + " ÷ 7!",
          expZh: addD + " ÷ 7 = " + Math.floor(addD / 7) + " 週餘 " + (addD % 7) + " 天；從" + daysZh[start] + "往後數 " + (addD % 7) + " 天是" + daysZh[end] + "。",
          expEn: addD + " ≡ " + (addD % 7) + " (mod 7); advancing " + (addD % 7) + " days from " + daysEn[start] + " gives " + daysEn[end] + "."
        };
      }
      if (tier === 2) {
        // Clock hand angle at H:30!
        var H = pick([1, 2, 3, 4, 5, 7, 8, 9, 10]);
        var deg = Math.abs(30 * H - 5.5 * 30);
        if (deg > 180) deg = 360 - deg;
        var trap = Math.abs(30 * H - 180);
        if (trap > 180) trap = 360 - trap;
        var alt1 = deg + 15 <= 180 ? deg + 15 : deg - 30;
        var alt2 = deg - 15 > 0 ? deg - 15 : deg + 30;
        var alt3 = deg + 30 <= 180 ? deg + 30 : deg - 45;
        var m2 = makeMCQ(deg + "°", [trap + "°", alt1 + "°", alt2 + "°", alt3 + "°"]);
        return {
          qZh: "鐘面夾角陷阱：下午 " + H + ":30 時，時針與分針之間的較小夾角是多少度？",
          qEn: "Clock Angle Trap: At " + H + ":30, what is the smaller angle between the hour hand and minute hand?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "別忘了 " + H + ":30 時，時針已經從 " + H + " 向 " + (H + 1) + " 走了「半格」(15°)！",
          hintEn: "Don't forget! At " + H + ":30 the hour hand has already moved halfway (15°) past " + H + "!",
          expZh: "時針角度 = 30°×" + H + " + 15° = " + (30 * H + 15) + "°，分針角度 = 180°，夾角 = |" + (30 * H + 15) + "° − 180°| = " + deg + "°。",
          expEn: "Hour hand at " + (30 * H + 15) + "°, minute hand at 180° → angle = " + deg + "°."
        };
      }
      // Tier 3: How many Fridays/Mondays in a 31-day month?
      var m3 = makeBilingualMCQ(
        "星期五、六、日",
        ["只可能是星期日", "星期一、二", "任何一天都可以"],
        "Fri, Sat, or Sun",
        ["Sunday only", "Mon or Tue", "Any day of the week"]
      );
      return {
        qZh: "月曆推理：一個 31 天的大月裡，若果「星期日」剛好出現了 5 次，那麼這個月的 1 號可以是星期幾？",
        qEn: "Calendar Logic: If a 31-day month has FIVE Sundays, which day of the week can the 1st of the month be?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "31 = 4×7 + 3，只有 1 號、2 號、3 號所屬的星期會出現 5 次！",
        hintEn: "31 = 4×7 + 3, so only the weekdays of the 1st, 2nd, and 3rd appear 5 times!",
        expZh: "31 天中只有 1、2、3 號會出現 5 次，因此星期日必須落在 1、2 或 3 號 → 1 號必為星期五、六或日！",
        expEn: "Sunday must be on the 1st, 2nd, or 3rd, so the 1st must be Fri, Sat, or Sun!"
      };
    }

    if (domain === "shapes_angles_sym") {
      if (tier === 1) {
        var n = pick([5, 6, 7, 8, 9, 10]);
        var sum = (n - 2) * 180;
        var m = makeMCQ(sum + "°", [(n * 180) + "°", ((n - 1) * 180) + "°", ((n - 3) * 180) + "°"]);
        return {
          qZh: "多邊形內角和：一個凸 " + n + " 邊形的所有內角加起來等於多少度？",
          qEn: "Polygon Angles: What is the sum of all interior angles of a convex " + n + "-gon?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "從一個頂點畫對角線，可以把 " + n + " 邊形分割成 (" + n + " − 2) 個三角形！",
          hintEn: "Diagonals from one vertex split an " + n + "-gon into (" + n + " − 2) triangles!",
          expZh: "內角和 = (" + n + " − 2) × 180° = " + (n - 2) + " × 180° = " + sum + "°。",
          expEn: "(" + n + " − 2) × 180° = " + sum + "°."
        };
      }
      if (tier === 2) {
        // Counting ALL squares in an n x n grid!
        var n2 = pick([3, 4]);
        var sq = n2 === 3 ? 14 : 30;
        var m2 = makeMCQ(sq, [n2 * n2, n2 * n2 + 1, sq - 4]);
        return {
          qZh: "數圖形奧數：一個 " + n2 + "×" + n2 + " 的正方形網格中，一共包含多少個「大小不同」的正方形？",
          qEn: "Counting Figures: How many squares of ALL sizes exist in a " + n2 + "×" + n2 + " grid?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "按邊長分類統計：1×1 有 " + (n2 * n2) + " 個，2×2 有幾個？3×3 呢？",
          hintEn: "Count by size: 1×1 (" + (n2 * n2) + ") + 2×2 + 3×3 + ...",
          expZh: "平方和公式：1² + 2² + … + " + n2 + "² = " + sq + " 個正方形！",
          expEn: "Sum of squares: 1² + 2² + … + " + n2 + "² = " + sq + " squares!"
        };
      }
      // Tier 3: Diagonals of an n-gon = n(n-3)/2
      var n3 = pick([6, 7, 8, 9, 10]);
      var diag = (n3 * (n3 - 3)) / 2;
      var m3 = makeMCQ(diag, [n3 * (n3 - 3), (n3 * (n3 - 1)) / 2, diag - n3]);
      return {
        qZh: "多邊形對角線定理：一個凸 " + n3 + " 邊形一共有多少條對角線？",
        qEn: "Polygon Diagonals: How many diagonals does a convex " + n3 + "-gon have?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "每個頂點不能連向自己及左右相鄰兩點，故可連出 (" + n3 + " − 3) 條；但每條對角線被兩端重複算了 2 次！",
        hintEn: "Each vertex connects to (" + n3 + " − 3) non-adjacent vertices; divide by 2 to avoid double-counting!",
        expZh: "對角線數 = " + n3 + " × (" + n3 + " − 3) ÷ 2 = " + diag + " 條。",
        expEn: n3 + " × (" + n3 + " − 3) ÷ 2 = " + diag + " diagonals."
      };
    }

    if (domain === "perimeter_area") {
      if (tier === 1) {
        // L-shape / staircase perimeter shift invariance!
        var w = ri(8, 16), h = ri(6, 12), cutW = ri(2, 5), cutH = ri(2, 4);
        var per = 2 * (w + h);
        var m = makeMCQ(per + " cm", [(per - 2 * cutW) + " cm", (per - 2 * (cutW + cutH)) + " cm", (per + 2 * cutH) + " cm", (per - cutW - cutH) + " cm"]);
        return {
          qZh: "平移周界妙法：一個長 " + w + " cm、闊 " + h + " cm 的長方形，從右上角剪去一個長 " + cutW + " cm、闊 " + cutH + " cm 的小長方形。餘下 L 形圖案的周界是多少？",
          qEn: "Perimeter Shift: A " + w + "×" + h + " cm rectangle has a " + cutW + "×" + cutH + " cm corner cut out. What is the perimeter of the remaining L-shape?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "把剪口凹進去的兩條內邊向外「平移」，看看能不能補回原來的長方形邊界！",
          hintEn: "Slide the two inward cut edges outward — they perfectly match the missing corner edges!",
          expZh: "角上剪去長方形不改變周界！周界 = 2 × (" + w + " + " + h + ") = " + per + " cm。",
          expEn: "Corner cutouts preserve perimeter! P = 2 × (" + w + " + " + h + ") = " + per + " cm."
        };
      }
      if (tier === 2) {
        // Fixed perimeter maximum area
        var P = pick([20, 24, 28, 32, 36]);
        var s = P / 4;
        var maxA = s * s;
        var m2 = makeMCQ(maxA + " cm²", [((s - 1) * (s + 1)) + " cm²", (maxA - 4) + " cm²", (maxA + s) + " cm²", ((s - 2) * (s + 2)) + " cm²"]);
        return {
          qZh: "等周最大面積：用一條長 " + P + " cm 的繩子圍成一個長方形（邊長為整數）。能圍出的「最大面積」是多少？",
          qEn: "Isoperimetric Optimality: A " + P + " cm string forms a rectangle. What is the MAXIMUM area it can enclose?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "長 + 闊 = " + (P / 2) + " cm。和固定時，長與闊越接近（即正方形），乘積越大！",
          hintEn: "Length + Width = " + (P / 2) + " cm. Product is maximized when Length = Width (a square)!",
          expZh: "圍成邊長 " + s + " cm 的正方形面積最大：" + s + " × " + s + " = " + maxA + " cm²。",
          expEn: "A square of side " + s + " cm maximizes area: " + s + " × " + s + " = " + maxA + " cm²."
        };
      }
      // Tier 3: Triangle median / parallel-line equal area!
      var rectA = pick([48, 60, 72, 84, 96]);
      var triA = rectA / 2;
      var m3 = makeBilingualMCQ(
        triA + " cm²",
        [(rectA / 4) + " cm²", (rectA / 3) + " cm²", "取決於點 P 的位置"],
        triA + " cm²",
        [(rectA / 4) + " cm²", (rectA / 3) + " cm²", "Depends on where P is"]
      );
      return {
        qZh: "等底等高「一半模型」：長方形 ABCD 的面積是 " + rectA + " cm²，點 P 是邊 AB 上「任意」一點。三角形 PCD 的面積是多少？",
        qEn: "Half-Area Model: Rectangle ABCD has area " + rectA + " cm². Point P lies ANYWHERE on side AB. What is the area of triangle PCD?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "無論 P 移到哪裡，△PCD 的底永遠是 CD，高永遠等於長方形的闊！",
        hintEn: "No matter where P moves, △PCD keeps base CD and height equal to the rectangle's width!",
        expZh: "△PCD 面積 = ½ × 底(CD) × 高(BC) = ½ × 長方形面積 = " + triA + " cm²（不隨 P 位置改變）！",
        expEn: "Area(△PCD) = ½ × CD × BC = ½ × " + rectA + " = " + triA + " cm², invariant as P slides!"
      };
    }

    if (domain === "circle_geometry") {
      if (tier === 1) {
        // Semicircle perimeter trap! (pi*r + 2r)
        var r = pick([7, 14]);
        var per = Math.round((22 / 7) * r) + 2 * r;
        var trap = Math.round((22 / 7) * r);
        var m = makeMCQ(per + " cm", [trap + " cm", (2 * trap) + " cm", (per + r) + " cm"]);
        return {
          qZh: "半圓周界陷阱：一個半徑為 " + r + " cm 的半圓形花圃（取 π ≈ 22/7），它的完整周界是多少？",
          qEn: "Semicircle Perimeter Trap: Find the FULL perimeter of a semicircle with radius " + r + " cm (use π ≈ 22/7).",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "切忌漏掉底部那條直徑！半圓周界 = 半條圓弧 + 直徑。",
          hintEn: "Don't forget the straight diameter closing the semicircle: P = πr + 2r!",
          expZh: "弧長 = (22/7) × " + r + " = " + trap + " cm，加上直徑 " + (2 * r) + " cm，共 " + per + " cm！",
          expEn: "Arc = " + trap + " cm, plus diameter " + (2 * r) + " cm = " + per + " cm!"
        };
      }
      if (tier === 2) {
        // Annulus ring: pi(R^2 - r^2)
        var R = pick([5, 6, 10]), r2 = R - 2;
        var coeff = R * R - r2 * r2;
        var m2 = makeMCQ(coeff + "π cm²", [((R - r2) * (R - r2)) + "π cm²", (R * R + r2 * r2) + "π cm²", (2 * coeff) + "π cm²"]);
        return {
          qZh: "同心圓環面積：外圓半徑 " + R + " cm、內圓半徑 " + r2 + " cm，求圓環（陰影部分）面積（答案以 π 表示）。",
          qEn: "Concentric Annulus: Outer radius = " + R + " cm, inner radius = " + r2 + " cm. Find the ring area in terms of π.",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "大圓減小圓：π(R² − r²)，小心不是 π(R − r)²！",
          hintEn: "Compute π(R² − r²), NOT π(R − r)²!",
          expZh: "π(" + R + "² − " + r2 + "²) = π(" + (R * R) + " − " + (r2 * r2) + ") = " + coeff + "π cm²。",
          expEn: "π(" + (R * R) + " − " + (r2 * r2) + ") = " + coeff + "π cm²."
        };
      }
      // Tier 3: Square inside circle vs circle inside square ratio = 1 : 2!
      var m3 = makeBilingualMCQ(
        "2 倍", ["4 倍", "π 倍", "1.5 倍"],
        "2×", ["4×", "π×", "1.5×"]
      );
      return {
        qZh: "🏆 方中圓與圓中方：一個圓的「外切正方形」面積，是這個圓的「內接正方形」面積的幾倍？",
        qEn: "🏆 Circumscribed vs Inscribed Square: The square OUTSIDE a circle has how many times the area of the square INSIDE the same circle?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "設圓半徑為 r：外切正方形邊長是 2r；內接正方形的對角線是 2r（面積 = ½ × 對角線²）！",
        hintEn: "Let radius = r: outer square side = 2r (area 4r²); inner square diagonal = 2r (area = ½(2r)² = 2r²)!",
        expZh: "外切正方形面積 = (2r)² = 4r²；內接正方形面積 = ½ × (2r)² = 2r²；比例恆為 4r² ÷ 2r² = 2 倍！",
        expEn: "Outer area = 4r², Inner area = 2r² ⇒ exact ratio is always 2×!"
      };
    }

    if (domain === "volume_3d_nets") {
      if (tier === 1) {
        // Painted n x n x n cube: 2-face painted = 12(n-2)
        var n = pick([3, 4, 5]);
        var twoFace = 12 * (n - 2);
        var m = makeMCQ(twoFace, [8, 6 * (n - 2) * (n - 2), (n - 2) * (n - 2) * (n - 2), 12 * n]);
        return {
          qZh: "染色正方體奧數：把一個 " + n + "×" + n + "×" + n + " 大正方體的表面全部塗紅，再切成 " + (n * n * n) + " 塊小正方體。請問恰好有「2 面」塗紅的小正方體有幾塊？",
          qEn: "Painted Cube: A " + n + "×" + n + "×" + n + " cube is painted red outside and cut into unit cubes. How many unit cubes have EXACTLY 2 red faces?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "2 面塗紅的方塊全在 12 條「稜」的中間（去掉兩端 3 面角塊）！",
          hintEn: "2-face cubes lie along the 12 edges excluding the 2 corner cubes on each edge!",
          expZh: "每條稜有 (" + n + " − 2) 塊，共 12 條稜：12 × (" + n + " − 2) = " + twoFace + " 塊！（3面=8，1面=6(n−2)²，0面=(n−2)³）",
          expEn: "12 edges × (" + n + " − 2) = " + twoFace + " cubes!"
        };
      }
      if (tier === 2) {
        // Water displacement
        var L = pick([10, 12, 15]), W = pick([8, 10]), dh = ri(2, 5);
        var vol = L * W * dh;
        var m2 = makeMCQ(vol + " cm³", [(L * W * (dh + 3)) + " cm³", (vol / 2) + " cm³", (vol + L * W) + " cm³"]);
        return {
          qZh: "排水法測體積：一個長 " + L + " cm、闊 " + W + " cm 的長方體水箱原水深 6 cm。完全浸入一塊石頭後水面升至 " + (6 + dh) + " cm（水未溢出）。石頭體積是多少？",
          qEn: "Water Displacement: A " + L + "×" + W + " cm tank holds water 6 cm deep. Submerging a stone raises the water to " + (6 + dh) + " cm. What is the stone's volume?",
          opts: m2.opts, ansIdx: m2.ansIdx,
          hintZh: "石頭體積 = 上升那層水的體積 = 底面積 × 水位升幅！",
          hintEn: "Stone volume = Base area × Rise in water level!",
          expZh: "水位上升 " + dh + " cm；石頭體積 = " + L + " × " + W + " × " + dh + " = " + vol + " cm³。",
          expEn: "Rise = " + dh + " cm ⇒ Volume = " + L + " × " + W + " × " + dh + " = " + vol + " cm³."
        };
      }
      // Tier 3: Euler's polyhedron formula V - E + F = 2
      var poly = pick([
        { nameZh: "六角柱", nameEn: "Hexagonal Prism", V: 12, F: 8, E: 18 },
        { nameZh: "五角錐", nameEn: "Pentagonal Pyramid", V: 6, F: 6, E: 10 },
        { nameZh: "正八面體", nameEn: "Regular Octahedron", V: 6, F: 8, E: 12 }
      ]);
      var m3 = makeMCQ(poly.E, [poly.E + 2, poly.E - 2, poly.V + poly.F]);
      return {
        qZh: "歐拉多面體定理 (V − E + F = 2)：已知「" + poly.nameZh + "」有 " + poly.V + " 個頂點 (V) 和 " + poly.F + " 個面 (F)，它必定有多少條稜 (E)？",
        qEn: "Euler's Formula (V − E + F = 2): A " + poly.nameEn + " has V = " + poly.V + " vertices and F = " + poly.F + " faces. How many edges (E) must it have?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "套用歐拉公式：E = V + F − 2！",
        hintEn: "Rearrange Euler's formula: E = V + F − 2!",
        expZh: "E = " + poly.V + " + " + poly.F + " − 2 = " + poly.E + " 條稜。",
        expEn: "E = " + poly.V + " + " + poly.F + " − 2 = " + poly.E + " edges."
      };
    }

    if (domain === "measurement_units") {
      if (tier === 1) {
        // Tree planting (植樹問題)
        var dist = pick([60, 80, 100, 120]), gap = pick([5, 10]);
        var intervals = dist / gap;
        var trees = intervals + 1;
        var m = makeMCQ(trees, [intervals, intervals - 1, trees + 1]);
        return {
          qZh: "植樹問題：在一條長 " + dist + " 米的直路一旁種樹，每隔 " + gap + " 米種一棵，而且「頭尾兩端都種」。一共需要多少棵樹？",
          qEn: "Tree-Planting Problem: Along a " + dist + " m straight road, trees are planted every " + gap + " m including BOTH ends. How many trees in total?",
          opts: m.opts, ansIdx: m.ansIdx,
          hintZh: "先算共有多少個間隔 (" + dist + " ÷ " + gap + ")，兩端都種時「棵數 = 間隔數 + 1」！",
          hintEn: "Find intervals (" + dist + " ÷ " + gap + "), then add 1 when both ends are planted!",
          expZh: "間隔數 = " + dist + " ÷ " + gap + " = " + intervals + "；兩端都種 → " + intervals + " + 1 = " + trees + " 棵。",
          expEn: "Intervals = " + intervals + "; planting both ends gives " + intervals + " + 1 = " + trees + " trees."
        };
      }
      if (tier === 2) {
        // Broken ruler + cutting wood trap!
        var cuts = ri(4, 7), minsPerCut = ri(3, 6);
        var pieces = cuts + 1;
        var totalT = cuts * minsPerCut;
        var trap = pieces * minsPerCut;
        var m2 = makeBilingualMCQ(
          totalT + " 分鐘",
          [trap + " 分鐘", ((cuts - 1) * minsPerCut) + " 分鐘", (totalT + 2) + " 分鐘"],
          totalT + " min",
          [trap + " min", ((cuts - 1) * minsPerCut) + " min", (totalT + 2) + " min"]
        );
        return {
          qZh: "鋸木頭陷阱：把一根長木頭鋸成 " + pieces + " 段，每鋸一刀需要 " + minsPerCut + " 分鐘。一共需要多少分鐘？",
          qEn: "Sawing Log Trap: Cutting a log takes " + minsPerCut + " minutes per cut. How long does it take to cut it into " + pieces + " pieces?",
          optsZh: m2.optsZh, optsEn: m2.optsEn, ansIdx: m2.ansIdx,
          hintZh: "鋸成 " + pieces + " 段只需要鋸幾刀？（不是 " + pieces + " 刀！）",
          hintEn: "How many cuts produce " + pieces + " pieces? (Hint: fewer than " + pieces + "!)",
          expZh: "鋸成 " + pieces + " 段只需鋸 " + cuts + " 刀，總時間 = " + cuts + " × " + minsPerCut + " = " + totalT + " 分鐘。",
          expEn: pieces + " pieces require only " + cuts + " cuts → " + cuts + " × " + minsPerCut + " = " + totalT + " min."
        };
      }
      // Tier 3: Bachet's Weighing Problem (1, 3, 9 g measure up to 13 g!)
      var m3 = makeBilingualMCQ(
        "3 個（1g、3g、9g）",
        ["4 個（1g、2g、4g、8g）", "6 個", "13 個"],
        "3 weights (1g, 3g, 9g)",
        ["4 weights (1g, 2g, 4g, 8g)", "6 weights", "13 weights"]
      );
      return {
        qZh: "🏆 天平砝碼奧數：如果砝碼可以放在天平的「左右兩盤」，最少需要幾個砝碼就能稱出 1g 至 13g 的所有整數重量？",
        qEn: "🏆 Two-Pan Balance Olympiad: If weights may be placed on EITHER pan of a balance, what is the MINIMUM number of weights to measure every integer from 1g to 13g?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "兩盤都可放代表每個砝碼有「+、−、不用」3 種狀態（三進制 1, 3, 9）！例如 2g = 3g − 1g！",
        hintEn: "Each weight can add (+), subtract (−), or sit out (0) — powers of 3: 1g, 3g, 9g!",
        expZh: "只需 3 個三進制砝碼 (1g, 3g, 9g)！因為 1+3+9 = 13，例如 5g = 9 − 3 − 1，7g = 9 + 1 − 3！",
        expEn: "Only 3 weights (1g, 3g, 9g)! Using balanced ternary, every weight 1..13 is measurable!"
      };
    }

    if (domain === "coordinates_compass") {
      if (tier === 1) {
        // 8-compass angular turn
        var dirsZh = ["北", "東北", "東", "東南", "南", "西南", "西", "西北"];
        var dirsEn = ["North (N)", "Northeast (NE)", "East (E)", "Southeast (SE)", "South (S)", "Southwest (SW)", "West (W)", "Northwest (NW)"];
        var start = ri(0, 7), steps = pick([3, 5]);
        var deg = steps * 45;
        var end = (start + steps) % 8;
        var wZh = [1, 2, 4].map(function (o) { return dirsZh[(end + o) % 8]; });
        var wEn = [1, 2, 4].map(function (o) { return dirsEn[(end + o) % 8]; });
        var m = makeBilingualMCQ(dirsZh[end], wZh, dirsEn[end], wEn);
        return {
          qZh: "方位角旋轉：你原本面向「" + dirsZh[start] + "」，順時針旋轉 " + deg + "° 後，現在面向哪個方向？",
          qEn: "Compass Rotation: Facing " + dirsEn[start] + ", you rotate " + deg + "° clockwise. Which direction do you face now?",
          optsZh: m.optsZh, optsEn: m.optsEn, ansIdx: m.ansIdx,
          hintZh: "八個主方位每相鄰一格是 45°，" + deg + "° 相當於順時針轉動 " + steps + " 格！",
          hintEn: "Each of the 8 compass steps is 45°, so " + deg + "° is " + steps + " steps clockwise!",
          expZh: deg + "° ÷ 45° = " + steps + " 格；從「" + dirsZh[start] + "」順時針走 " + steps + " 格即面向「" + dirsZh[end] + "」。",
          expEn: steps + " steps of 45° clockwise from " + dirsEn[start] + " lands on " + dirsEn[end] + "."
        };
      }
      if (tier === 2) {
        // Grid lattice triangle area via bounding box
        var x1 = 1, y1 = 1, x2 = 5, y2 = 3, x3 = 3, y3 = 7;
        // |(4)(6) - (2)(2)| / 2 = |24 - 4|/2 = 10
        var area = 10;
        var m2 = makeBilingualMCQ(
          area + " 平方單位",
          ["12 平方單位", "8 平方單位", "20 平方單位"],
          area + " sq units",
          ["12 sq units", "8 sq units", "20 sq units"]
        );
        return {
          qZh: "坐標格點面積（補形法）：三角形三個頂點在坐標平面上的位置是 A(1,1)、B(5,3)、C(3,7)。這個三角形的面積是多少？",
          qEn: "Coordinate Triangle Area: Find the area of △ABC with vertices A(1,1), B(5,3), and C(3,7).",
          optsZh: m2.optsZh, optsEn: m2.optsEn, ansIdx: m2.ansIdx,
          hintZh: "畫一個包住 A、B、C 的 4×6 長方形（面積 24），再減去周圍 3 個直角三角形的面積！",
          hintEn: "Enclose △ABC in a 4×6 rectangle (area 24) and subtract the 3 surrounding right triangles!",
          expZh: "外框面積 4×6 = 24；減去三個角三角形 (½×4×2 = 4)、(½×2×4 = 4)、(½×2×6 = 6)，得 24 − 14 = 10 平方單位！",
          expEn: "Bounding box 24 − (4 + 4 + 6) = 10 square units!"
        };
      }
      // Tier 3: Shortest Manhattan grid paths from (0,0) to (3,2) = C(5,2) = 10
      var pGrid = pick([
        { w: 3, h: 2, ans: 10, wrong: [6, 8, 12] },
        { w: 3, h: 3, ans: 20, wrong: [9, 12, 18] },
        { w: 4, h: 2, ans: 15, wrong: [8, 12, 20] }
      ]);
      var m3 = makeMCQ(pGrid.ans, pGrid.wrong);
      return {
        qZh: "格點最短路徑（帕斯卡標數法）：在坐標格上從 (0,0) 出發，每次只能「向右 1 格或向上 1 格」，走到 (" + pGrid.w + "," + pGrid.h + ") 共有幾條不同最短路徑？",
        qEn: "Shortest Grid Paths: Moving only RIGHT or UP by 1 unit each step from (0,0) to (" + pGrid.w + "," + pGrid.h + "), how many distinct shortest paths exist?",
        opts: m3.opts, ansIdx: m3.ansIdx,
        hintZh: "每個交點的路徑數 = 左邊交點 + 下方交點（即組合數 C(" + (pGrid.w + pGrid.h) + ", " + pGrid.h + ")）！",
        hintEn: "Paths to each vertex = paths from left + paths from below, i.e., C(" + (pGrid.w + pGrid.h) + ", " + pGrid.h + ")!",
        expZh: "總共要走 " + (pGrid.w + pGrid.h) + " 步，其中選 " + pGrid.h + " 步向上：C(" + (pGrid.w + pGrid.h) + "," + pGrid.h + ") = " + pGrid.ans + " 條！",
        expEn: "Choosing " + pGrid.h + " UP steps out of " + (pGrid.w + pGrid.h) + " total steps gives C(" + (pGrid.w + pGrid.h) + "," + pGrid.h + ") = " + pGrid.ans + " paths!"
      };
    }

    if (domain === "statistics_prob") {
      if (tier === 1) {
        // Reverse mean: 4 tests avg 86, what 5th score raises avg to 88?
        var nTests = 4, oldAvg = ri(80, 88), newAvg = oldAvg + 2;
        var need = newAvg * (nTests + 1) - oldAvg * nTests;
        var m = makeBilingualMCQ(
          need + " 分",
          [(newAvg + 2) + " 分", (need - 2) + " 分", (need + 4) + " 分"],
          need + " pts",
          [(newAvg + 2) + " pts", (need - 2) + " pts", (need + 4) + " pts"]
        );
        return {
          qZh: "平均數反推：小晴前 " + nTests + " 次數學測驗平均分是 " + oldAvg + " 分。她第 5 次測驗要考多少分，才能把 5 次總平均拉高到 " + newAvg + " 分？",
          qEn: "Reverse Mean: Chloe averaged " + oldAvg + " across " + nTests + " quizzes. What must she score on the 5th quiz to raise her average to " + newAvg + "?",
          optsZh: m.optsZh, optsEn: m.optsEn, ansIdx: m.ansIdx,
          hintZh: "移多補少法：第 5 次除了要拿 " + newAvg + " 分，還要替前 " + nTests + " 次各補上 2 分！",
          hintEn: "The 5th quiz must score " + newAvg + " PLUS +2 extra points for each of the previous " + nTests + " quizzes!",
          expZh: "目標總分 = 5 × " + newAvg + " = " + (5 * newAvg) + "；原總分 = 4 × " + oldAvg + " = " + (4 * oldAvg) + "；差 = " + need + " 分。",
          expEn: "5 × " + newAvg + " − 4 × " + oldAvg + " = " + need + " points."
        };
      }
      if (tier === 2) {
        // Pigeonhole Principle (抽屜原理)
        var colors = pick([3, 4, 5]);
        var ans2 = colors + 1;
        var m2 = makeBilingualMCQ(
          ans2 + " 隻",
          [(colors * 2) + " 隻", colors + " 隻", (colors * 2 + 1) + " 隻"],
          ans2 + " socks",
          [(colors * 2) + " socks", colors + " socks", (colors * 2 + 1) + " socks"]
        );
        return {
          qZh: "抽屜原理 (Pigeonhole Principle)：黑漆漆的抽屜裡混放了 " + colors + " 種不同顏色的襪子（每種各 10 隻）。閉上眼睛最少要摸出多少隻，才能「必定」配成一雙同色襪子？",
          qEn: "Pigeonhole Principle: A dark drawer has 10 socks of each of " + colors + " colors. What is the MINIMUM number to pull blindly to GUARANTEE one matching pair?",
          optsZh: m2.optsZh, optsEn: m2.optsEn, ansIdx: m2.ansIdx,
          hintZh: "考慮「最倒楣的情況」：前 " + colors + " 隻剛好每種顏色各抽 1 隻……再多抽 1 隻會怎樣？",
          hintEn: "Worst-case scenario: the first " + colors + " socks are all different colors. What happens on the next sock?",
          expZh: "最壞情況摸出 " + colors + " 隻不同色，第 " + ans2 + " 隻必定與其中一隻同色！故最少摸 " + ans2 + " 隻。",
          expEn: "After " + colors + " distinct socks, sock #" + ans2 + " MUST match one of them!"
        };
      }
      // Tier 3: Two dice sum = 7 probability!
      var m3 = makeBilingualMCQ(
        "1/6（即 6/36）", ["1/12（即 3/36）", "7/36", "1/11"],
        "1/6 (6/36)", ["1/12 (3/36)", "7/36", "1/11"]
      );
      return {
        qZh: "雙骰子古典概率：同時擲兩顆均勻的六面骰子，兩顆點數之和恰好等於 7 的概率是多少？",
        qEn: "Two-Dice Probability: When rolling two fair 6-sided dice, what is the exact probability that their sum is 7?",
        optsZh: m3.optsZh, optsEn: m3.optsEn, ansIdx: m3.ansIdx,
        hintZh: "兩顆骰子共有 6 × 6 = 36 種等可能有序結果；列出和為 7 的所有配對：(1,6), (2,5)…",
        hintEn: "There are 6 × 6 = 36 equally likely ordered pairs; list all pairs summing to 7!",
        expZh: "共有 6 種配對：(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)；概率 = 6/36 = 1/6（也是兩骰子最容易出現的點數和！）。",
        expEn: "6 favorable pairs out of 36 total → 6/36 = 1/6 (the most probable two-dice sum!)."
      };
    }

    // Default / negative_roman
    if (tier === 1) {
      var low = -ri(5, 14), high = ri(4, 15);
      var diff = high - low;
      var trapDiff = Math.abs(high + low) || Math.abs(high);
      var m = makeMCQ(diff + "°C", [trapDiff + "°C", (diff - 2) + "°C", (diff + 2) + "°C", (Math.abs(low) + 1) + "°C"]);
      return {
        qZh: "有向數溫差：哈爾濱清晨氣溫是 " + low + "°C，中午升至 " + high + "°C。這半天溫差（最高減最低）是多少度？",
        qEn: "Signed Range: Morning temperature was " + low + "°C and noon reached " + high + "°C. What was the temperature rise?",
        opts: m.opts, ansIdx: m.ansIdx,
        hintZh: "在數線上看從 " + low + " 到 0 的距離，再加上從 0 到 " + high + " 的距離！",
        hintEn: "Measure distance on the number line from " + low + " to 0, plus 0 to " + high + "!",
        expZh: high + " − (" + low + ") = " + high + " + " + (-low) + " = " + diff + "°C。",
        expEn: high + " − (" + low + ") = " + diff + "°C."
      };
    }
    if (tier === 2) {
      var romans = [
        { r: "MCMXCIX", v: 1999, w: [2199, 1989, 2009] },
        { r: "CDXLIV", v: 444, w: [666, 464, 544] },
        { r: "CMXLIX", v: 949, w: [1149, 969, 849] }
      ];
      var rm = pick(romans);
      var m2 = makeMCQ(rm.v, rm.w);
      return {
        qZh: "羅馬數制減法法則：羅馬數字 " + rm.r + " 代表哪個阿拉伯數字？",
        qEn: "Roman Subtractive Rule: Convert the Roman numeral " + rm.r + " into a standard number.",
        opts: m2.opts, ansIdx: m2.ansIdx,
        hintZh: "當較小符號位於較大符號「左邊」時表示相減（如 CM = 900，XL = 40，IX = 9）！",
        hintEn: "A smaller symbol before a larger one subtracts (CM = 900, CD = 400, XL = 40, IX = 9)!",
        expZh: "按減法組合分段解讀，" + rm.r + " = " + rm.v + "。",
        expEn: "Grouping subtractive pairs gives " + rm.r + " = " + rm.v + "."
      };
    }
    var c3 = ri(3, 9), d3 = ri(4, 10);
    if (d3 === c3) d3 += 2;
    var sumSol = 2 * c3;
    var m3 = makeMCQ(sumSol, [0, d3 * 2, c3 + d3, c3]);
    return {
      qZh: "絕對值對稱推理：在數線上，與點 " + c3 + " 距離剛好等於 " + d3 + " 的兩個數之和是多少？",
      qEn: "Absolute-Value Symmetry: On the number line, two numbers are at distance " + d3 + " from " + c3 + ". What is the SUM of those two numbers?",
      opts: m3.opts, ansIdx: m3.ansIdx,
      hintZh: "這兩個數分別是 (" + c3 + " + " + d3 + ") 和 (" + c3 + " − " + d3 + ")，相加時 " + d3 + " 會怎樣？",
      hintEn: "The two numbers are (" + c3 + " + " + d3 + ") and (" + c3 + " − " + d3 + "). Add them together!",
      expZh: "(" + c3 + " + " + d3 + ") + (" + c3 + " − " + d3 + ") = 2 × " + c3 + " = " + sumSol + "（與距離 " + d3 + " 無關！）。",
      expEn: "(" + c3 + " + " + d3 + ") + (" + c3 + " − " + d3 + ") = 2 × " + c3 + " = " + sumSol + "!"
    };
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"solved":0,"streak":0,"tiers":{}}');
    } catch (e) {
      return { solved: 0, streak: 0, tiers: {} };
    }
  }
  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("kyc-gifted-math-style")) return;
    var st = document.createElement("style");
    st.id = "kyc-gifted-math-style";
    st.textContent = [
      "#kyc-gifted-pill{position:fixed;top:12px;left:12px;z-index:9998;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9999px;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;font:700 13px/1.2 'Noto Sans TC','Segoe UI',sans-serif;border:2px solid rgba(255,255,255,.35);box-shadow:0 8px 24px rgba(79,70,229,.35);cursor:pointer;white-space:nowrap;transition:transform .15s ease,box-shadow .15s ease;}",
      "#kyc-gifted-pill.kyc-pill-compact{padding:5px 10px;font-size:11.5px;border-width:1.5px;box-shadow:0 4px 14px rgba(79,70,229,.28);}",
      "#kyc-gifted-pill:hover{transform:translateY(-1px) scale(1.03);box-shadow:0 12px 28px rgba(79,70,229,.45);}",
      "#kyc-gifted-wrap{max-width:920px;margin:28px auto 16px;padding:0 16px;font-family:'Noto Sans TC','Segoe UI',system-ui,sans-serif;box-sizing:border-box;color:#0f172a;}",
      "#kyc-gifted-wrap.kyc-gm-modal-open{position:fixed;inset:0;z-index:10000;max-width:none;margin:0;padding:24px 16px;background:rgba(2,6,23,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);overflow-y:auto;display:flex;align-items:flex-start;justify-content:center;}",
      "#kyc-gifted-wrap.kyc-gm-modal-open .kyc-gm-card{width:100%;max-width:900px;margin:auto 0;}",
      ".kyc-gm-close{display:none;padding:6px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;}",
      "#kyc-gifted-wrap.kyc-gm-modal-open .kyc-gm-close{display:inline-flex;align-items:center;gap:4px;}",
      ".kyc-gm-card{background:linear-gradient(145deg,#0f172a 0%,#1e1b4b 55%,#172554 100%);color:#f8fafc;border-radius:24px;padding:24px;border:2px solid rgba(129,140,248,.4);box-shadow:0 20px 45px rgba(15,23,42,.28);}",
      ".kyc-gm-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;}",
      ".kyc-gm-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:9999px;background:rgba(251,191,36,.16);color:#fde68a;border:1px solid rgba(251,191,36,.4);font-size:12px;font-weight:800;}",
      ".kyc-gm-title{font-size:21px;font-weight:900;margin:6px 0 0;background:linear-gradient(90deg,#fde68a,#93c5fd,#c4b5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}",
      ".kyc-gm-stats{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}",
      ".kyc-gm-stat{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:6px 12px;font-size:12px;font-weight:700;color:#e2e8f0;}",
      ".kyc-gm-tiers{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;}",
      ".kyc-gm-tier{padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#cbd5e1;font-size:13px;font-weight:800;cursor:pointer;transition:all .15s;}",
      ".kyc-gm-tier.active{background:#fbbf24;color:#0f172a;border-color:#fde68a;box-shadow:0 4px 14px rgba(251,191,36,.35);}",
      ".kyc-gm-q{background:rgba(15,23,42,.55);border:1px solid rgba(148,163,184,.25);border-radius:16px;padding:18px;font-size:17px;line-height:1.65;font-weight:700;color:#fff;margin-bottom:16px;}",
      ".kyc-gm-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px;}",
      ".kyc-gm-opt{padding:13px 16px;border-radius:14px;border:1.5px solid rgba(148,163,184,.3);background:rgba(30,41,59,.85);color:#f8fafc;font-size:15px;font-weight:800;text-align:left;cursor:pointer;transition:all .15s;}",
      ".kyc-gm-opt:hover:not(:disabled){border-color:#818cf8;background:rgba(67,56,202,.45);transform:translateY(-1px);}",
      ".kyc-gm-opt.ok{background:rgba(16,185,129,.28);border-color:#34d399;color:#a7f3d0;}",
      ".kyc-gm-opt.bad{background:rgba(244,63,94,.28);border-color:#fb7185;color:#fecdd3;}",
      ".kyc-gm-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;}",
      ".kyc-gm-btn{padding:9px 16px;border-radius:12px;border:none;font-size:13px;font-weight:800;cursor:pointer;transition:all .15s;}",
      ".kyc-gm-btn-hint{background:rgba(56,189,248,.16);color:#7dd3fc;border:1px solid rgba(56,189,248,.35);}",
      ".kyc-gm-btn-next{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#0f172a;}",
      ".kyc-gm-btn-lang{background:rgba(255,255,255,.1);color:#e2e8f0;border:1px solid rgba(255,255,255,.2);margin-left:auto;}",
      ".kyc-gm-box{margin-top:14px;padding:14px 16px;border-radius:14px;font-size:14px;line-height:1.6;}",
      ".kyc-gm-hint{background:rgba(14,116,144,.28);border:1px solid rgba(56,189,248,.4);color:#e0f2fe;}",
      ".kyc-gm-exp-ok{background:rgba(6,95,70,.35);border:1px solid rgba(52,211,153,.5);color:#d1fae5;}",
      ".kyc-gm-exp-no{background:rgba(120,53,15,.4);border:1px solid rgba(251,191,36,.5);color:#fef3c7;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function createAntiOverlapController(badgeEl, wrapEl) {
    var busy = false;
    var timer = null;

    function isVisibleObstacle(el, vw, vh) {
      if (!el || el === badgeEl || badgeEl.contains(el)) return false;
      if (wrapEl && (el === wrapEl || wrapEl.contains(el))) return false;
      var tag = el.tagName;
      if (
        tag === "HTML" || tag === "BODY" || tag === "HEAD" ||
        tag === "SCRIPT" || tag === "STYLE" || tag === "CANVAS" ||
        tag === "BR" || tag === "HR" || tag === "META" || tag === "LINK"
      ) return false;
      if (el.id === "root" || el.id === "app") return false;

      var st = window.getComputedStyle(el);
      if (!st || st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) < 0.05) {
        return false;
      }
      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
      if (r.width >= vw * 0.85 && r.height >= vh * 0.55) return false;

      if (
        tag === "H1" || tag === "H2" || tag === "H3" || tag === "H4" ||
        tag === "BUTTON" || tag === "A" || tag === "SELECT" || tag === "INPUT" ||
        tag === "TEXTAREA" || tag === "LABEL" || tag === "P" || tag === "LI" ||
        tag === "IMG" || tag === "SUMMARY" || tag === "BLOCKQUOTE" ||
        el.getAttribute("role") === "button" ||
        (el.classList && el.classList.contains("back-btn"))
      ) {
        if (tag === "IMG" && r.width > vw * 0.6 && r.height > vh * 0.5) return false;
        return true;
      }
      if (tag === "SVG") {
        return r.width <= 140 && r.height <= 140;
      }

      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
          return true;
        }
      }

      if (r.height <= 120 && r.width <= vw * 0.7) {
        var bg = st.backgroundColor;
        var hasBg = bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)";
        var hasBorder = parseFloat(st.borderTopWidth) > 0 || parseFloat(st.borderBottomWidth) > 0;
        if ((hasBg || hasBorder) && (r.top < 110 || r.bottom > vh - 110)) {
          return true;
        }
      }
      return false;
    }

    function collectObstacles(vw, vh) {
      var list = [];
      var nodes = document.querySelectorAll(
        "h1,h2,h3,h4,button,a,select,input,textarea,label,p,li,img,svg,span,div,header,nav,footer,[role='button'],.back-btn"
      );
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!isVisibleObstacle(el, vw, vh)) continue;
        var r = el.getBoundingClientRect();
        var tag = el.tagName;
        var isHeading = tag === "H1" || tag === "H2";
        var priority = (isHeading || tag === "BUTTON" || tag === "A" || tag === "SELECT" || tag === "INPUT") ? 12 : 1;
        list.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, priority: priority, isHeading: isHeading });
      }
      return list;
    }

    function scoreRect(cand, obstacles, pad) {
      var rawArea = 0;
      var weighted = 0;
      var hitsHeading = false;
      var cL = cand.left - pad, cT = cand.top - pad, cR = cand.right + pad, cB = cand.bottom + pad;
      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        var rx = Math.max(0, Math.min(cand.right, o.right) - Math.max(cand.left, o.left));
        var ry = Math.max(0, Math.min(cand.bottom, o.bottom) - Math.max(cand.top, o.top));
        if (rx > 0 && ry > 0) {
          rawArea += rx * ry;
          if (o.isHeading) hitsHeading = true;
        }
        var px = Math.max(0, Math.min(cR, o.right) - Math.max(cL, o.left));
        var py = Math.max(0, Math.min(cB, o.bottom) - Math.max(cT, o.top));
        if (px > 0 && py > 0) {
          weighted += px * py * o.priority;
          if (o.isHeading) hitsHeading = true;
        }
      }
      return { rawArea: rawArea, weighted: weighted, hitsHeading: hitsHeading };
    }

    function candidateRect(dockName, w, h, vw, vh) {
      if (dockName === "top-left") return { left: 12, top: 12, right: 12 + w, bottom: 12 + h };
      if (dockName === "bottom-left") return { left: 14, top: vh - 14 - h, right: 14 + w, bottom: vh - 14 };
      if (dockName === "bottom-right") return { left: vw - 14 - w, top: vh - 14 - h, right: vw - 14, bottom: vh - 14 };
      if (dockName === "bottom-center") return { left: Math.round((vw - w) / 2), top: vh - 14 - h, right: Math.round((vw + w) / 2), bottom: vh - 14 };
      if (dockName === "top-center") return { left: Math.round((vw - w) / 2), top: 12, right: Math.round((vw + w) / 2), bottom: 12 + h };
      if (dockName === "top-right") return { left: vw - 14 - w, top: 12, right: vw - 14, bottom: 12 + h };
      if (dockName === "mid-left") return { left: 10, top: Math.round((vh - h) / 2), right: 10 + w, bottom: Math.round((vh + h) / 2) };
      return { left: vw - 10 - w, top: Math.round((vh - h) / 2), right: vw - 10, bottom: Math.round((vh + h) / 2) };
    }

    function applyDock(dockName, compact, w, h, vw, vh) {
      badgeEl.classList.toggle("kyc-pill-compact", !!compact);
      badgeEl.dataset.kycDock = dockName + (compact ? "-compact" : "");
      badgeEl.style.top = "auto";
      badgeEl.style.bottom = "auto";
      badgeEl.style.left = "auto";
      badgeEl.style.right = "auto";
      if (dockName === "top-left") {
        badgeEl.style.top = "12px";
        badgeEl.style.left = "12px";
      } else if (dockName === "bottom-left") {
        badgeEl.style.bottom = "14px";
        badgeEl.style.left = "14px";
      } else if (dockName === "bottom-right") {
        badgeEl.style.bottom = "14px";
        badgeEl.style.right = "14px";
      } else if (dockName === "bottom-center") {
        badgeEl.style.bottom = "14px";
        badgeEl.style.left = Math.max(10, Math.round((vw - w) / 2)) + "px";
      } else if (dockName === "top-center") {
        badgeEl.style.top = "12px";
        badgeEl.style.left = Math.max(10, Math.round((vw - w) / 2)) + "px";
      } else if (dockName === "top-right") {
        badgeEl.style.top = "12px";
        badgeEl.style.right = "14px";
      } else if (dockName === "mid-left") {
        badgeEl.style.top = Math.max(10, Math.round((vh - h) / 2)) + "px";
        badgeEl.style.left = "10px";
      } else {
        badgeEl.style.top = Math.max(10, Math.round((vh - h) / 2)) + "px";
        badgeEl.style.right = "10px";
      }
    }

    function ensureNoBadgeOverlap() {
      if (busy || !badgeEl || !badgeEl.isConnected) return;
      busy = true;
      try {
        var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
        var vh = window.innerHeight || document.documentElement.clientHeight || 800;

        badgeEl.classList.remove("kyc-pill-compact");
        var rectFull = badgeEl.getBoundingClientRect();
        var wFull = Math.ceil(rectFull.width || 176);
        var hFull = Math.ceil(rectFull.height || 36);

        var obstacles = collectObstacles(vw, vh);
        var order = [
          "top-left",
          "bottom-left",
          "bottom-right",
          "bottom-center",
          "top-center",
          "top-right",
          "mid-left",
          "mid-right"
        ];

        var best = null;
        for (var i = 0; i < order.length; i++) {
          var dock = order[i];
          var sc = scoreRect(candidateRect(dock, wFull, hFull, vw, vh), obstacles, 6);
          if (sc.weighted === 0 && sc.rawArea === 0) {
            applyDock(dock, false, wFull, hFull, vw, vh);
            return;
          }
          var tieBias = (dock === "top-left" && sc.hitsHeading) ? 50000 : (i * 0.01);
          var totalScore = sc.weighted + tieBias;
          if (!best || totalScore < best.score) {
            best = { dock: dock, compact: false, w: wFull, h: hFull, score: totalScore, rawArea: sc.rawArea };
          }
        }

        for (var j = 0; j < order.length; j++) {
          var dock0 = order[j];
          var sc0 = scoreRect(candidateRect(dock0, wFull, hFull, vw, vh), obstacles, 0);
          if (sc0.rawArea === 0) {
            applyDock(dock0, false, wFull, hFull, vw, vh);
            return;
          }
        }

        badgeEl.classList.add("kyc-pill-compact");
        var rectCmp = badgeEl.getBoundingClientRect();
        var wCmp = Math.ceil(rectCmp.width || 132);
        var hCmp = Math.ceil(rectCmp.height || 28);
        for (var k = 0; k < order.length; k++) {
          var dockC = order[k];
          var scC = scoreRect(candidateRect(dockC, wCmp, hCmp, vw, vh), obstacles, 4);
          if (scC.weighted === 0 && scC.rawArea === 0) {
            applyDock(dockC, true, wCmp, hCmp, vw, vh);
            return;
          }
          var tieBiasC = (dockC === "top-left" && scC.hitsHeading) ? 50000 : (k * 0.01);
          var totalScoreC = scC.weighted + tieBiasC;
          if (scC.rawArea === 0 || totalScoreC < best.score) {
            best = { dock: dockC, compact: true, w: wCmp, h: hCmp, score: totalScoreC, rawArea: scC.rawArea };
            if (scC.rawArea === 0) break;
          }
        }

        if (best) {
          applyDock(best.dock, best.compact, best.w, best.h, vw, vh);
        } else {
          applyDock("bottom-left", true, wCmp, hCmp, vw, vh);
        }
      } finally {
        busy = false;
      }
    }

    function scheduleCheck(delay) {
      clearTimeout(timer);
      timer = setTimeout(ensureNoBadgeOverlap, delay == null ? 140 : delay);
    }

    if (typeof MutationObserver !== "undefined" && document.body) {
      var obs = new MutationObserver(function (mutations) {
        if (busy) return;
        for (var i = 0; i < mutations.length; i++) {
          var t = mutations[i].target;
          if (t === badgeEl || badgeEl.contains(t)) continue;
          if (wrapEl && (t === wrapEl || wrapEl.contains(t))) continue;
          scheduleCheck(180);
          break;
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener("resize", function () { scheduleCheck(120); });
    window.addEventListener("load", function () {
      ensureNoBadgeOverlap();
      setTimeout(ensureNoBadgeOverlap, 450);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { scheduleCheck(60); });
    }

    requestAnimationFrame(ensureNoBadgeOverlap);
    setTimeout(ensureNoBadgeOverlap, 180);
    setTimeout(ensureNoBadgeOverlap, 600);
    setTimeout(ensureNoBadgeOverlap, 1350);

    return { reposition: ensureNoBadgeOverlap };
  }

  function isLockedViewport() {
    var bs = window.getComputedStyle(document.body);
    var hs = window.getComputedStyle(document.documentElement);
    return (bs && bs.overflowY === "hidden") || (hs && hs.overflowY === "hidden");
  }

  function mountWidget() {
    if (document.getElementById("kyc-gifted-wrap")) return;
    injectStyles();

    var lang = "zh";
    var tier = 1;
    var prog = loadProgress();
    var prob = generateProblem(DOMAIN, tier, GRADE_NUM);
    var picked = null;
    var showHint = false;

    // Floating jump button (auto-repositioned if top-left collides with app title/buttons)
    var pill = document.createElement("button");
    pill.id = "kyc-gifted-pill";
    pill.type = "button";
    pill.textContent = "🏆 資優拔尖・奧數挑戰";
    document.body.appendChild(pill);

    var wrap = document.createElement("section");
    wrap.id = "kyc-gifted-wrap";
    wrap.setAttribute("aria-label", "Gifted Olympiad Challenge");
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(wrap, footer);
    } else {
      document.body.appendChild(wrap);
    }

    var antiOverlap = createAntiOverlapController(pill, wrap);

    pill.addEventListener("click", function () {
      if (isLockedViewport()) {
        wrap.classList.toggle("kyc-gm-modal-open");
      } else {
        wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    wrap.addEventListener("click", function (ev) {
      if (ev.target === wrap && wrap.classList.contains("kyc-gm-modal-open")) {
        wrap.classList.remove("kyc-gm-modal-open");
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && wrap.classList.contains("kyc-gm-modal-open")) {
        wrap.classList.remove("kyc-gm-modal-open");
      }
    });

    function render() {
      var isZh = lang === "zh";
      var dl = DOMAIN_LABELS[DOMAIN] || { zh: "奧數高階思維", en: "Olympiad Thinking" };
      var tierNames = isZh
        ? ["⭐ 拔尖進階", "⭐⭐ 逆向推理", "⭐⭐⭐ 奧數大師"]
        : ["⭐ Challenge", "⭐⭐ Reverse Logic", "⭐⭐⭐ Olympiad Master"];

      pill.textContent = isZh ? "🏆 資優拔尖・奧數挑戰" : "🏆 Gifted Olympiad";

      wrap.innerHTML = "";
      var card = document.createElement("div");
      card.className = "kyc-gm-card";

      // Header
      var top = document.createElement("div");
      top.className = "kyc-gm-top";
      var left = document.createElement("div");
      var badge = document.createElement("div");
      badge.className = "kyc-gm-badge";
      badge.textContent = "🏆 " + GRADE + " " + (isZh ? "資優拔尖專區 · " + dl.zh : "Gifted Olympiad · " + dl.en);
      var title = document.createElement("h2");
      title.className = "kyc-gm-title";
      title.textContent = isZh ? "奧數高階思維實驗室（無限動態出題）" : "Gifted Olympiad Studio (Procedural Generator)";
      left.appendChild(badge);
      left.appendChild(title);

      var stats = document.createElement("div");
      stats.className = "kyc-gm-stats";
      var s1 = document.createElement("span");
      s1.className = "kyc-gm-stat";
      s1.textContent = (isZh ? "✅ 已破題：" : "✅ Solved: ") + prog.solved;
      var s2 = document.createElement("span");
      s2.className = "kyc-gm-stat";
      s2.textContent = (isZh ? "🔥 連勝：" : "🔥 Streak: ") + prog.streak;
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "kyc-gm-close";
      closeBtn.textContent = isZh ? "✕ 關閉" : "✕ Close";
      closeBtn.addEventListener("click", function () {
        wrap.classList.remove("kyc-gm-modal-open");
      });
      stats.appendChild(s1);
      stats.appendChild(s2);
      stats.appendChild(closeBtn);

      top.appendChild(left);
      top.appendChild(stats);
      card.appendChild(top);

      // Tier selector
      var tRow = document.createElement("div");
      tRow.className = "kyc-gm-tiers";
      [1, 2, 3].forEach(function (tVal, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "kyc-gm-tier" + (tier === tVal ? " active" : "");
        b.textContent = tierNames[idx] + (prog.tiers && prog.tiers[tVal] ? " ✓" : "");
        b.addEventListener("click", function () {
          tier = tVal;
          prob = generateProblem(DOMAIN, tier, GRADE_NUM);
          picked = null;
          showHint = false;
          render();
        });
        tRow.appendChild(b);
      });
      card.appendChild(tRow);

      // Question
      var qDiv = document.createElement("div");
      qDiv.className = "kyc-gm-q";
      qDiv.textContent = isZh ? prob.qZh : prob.qEn;
      card.appendChild(qDiv);

      // Options
      var optGrid = document.createElement("div");
      optGrid.className = "kyc-gm-opts";
      var letters = ["A", "B", "C", "D"];
      var optList = isZh ? (prob.optsZh || prob.opts) : (prob.optsEn || prob.opts);
      optList.forEach(function (optText, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kyc-gm-opt";
        if (picked !== null) {
          btn.disabled = true;
          if (idx === prob.ansIdx) btn.className += " ok";
          else if (idx === picked) btn.className += " bad";
        }
        btn.textContent = letters[idx] + ".  " + optText;
        btn.addEventListener("click", function () {
          if (picked !== null) return;
          picked = idx;
          if (idx === prob.ansIdx) {
            prog.solved += 1;
            prog.streak += 1;
            prog.tiers = prog.tiers || {};
            prog.tiers[tier] = true;
          } else {
            prog.streak = 0;
          }
          saveProgress(prog);
          render();
        });
        optGrid.appendChild(btn);
      });
      card.appendChild(optGrid);

      // Actions
      var act = document.createElement("div");
      act.className = "kyc-gm-actions";
      if (picked === null) {
        var hBtn = document.createElement("button");
        hBtn.type = "button";
        hBtn.className = "kyc-gm-btn kyc-gm-btn-hint";
        hBtn.textContent = isZh ? "💡 蘇格拉底提示" : "💡 Socratic Hint";
        hBtn.addEventListener("click", function () {
          showHint = !showHint;
          render();
        });
        act.appendChild(hBtn);
      }
      var nBtn = document.createElement("button");
      nBtn.type = "button";
      nBtn.className = "kyc-gm-btn kyc-gm-btn-next";
      nBtn.textContent = isZh ? "🔄 換一題新數據" : "🔄 Fresh Problem";
      nBtn.addEventListener("click", function () {
        prob = generateProblem(DOMAIN, tier, GRADE_NUM);
        picked = null;
        showHint = false;
        render();
      });
      act.appendChild(nBtn);

      var lBtn = document.createElement("button");
      lBtn.type = "button";
      lBtn.className = "kyc-gm-btn kyc-gm-btn-lang";
      lBtn.textContent = isZh ? "EN" : "中文";
      lBtn.addEventListener("click", function () {
        lang = isZh ? "en" : "zh";
        render();
      });
      act.appendChild(lBtn);
      card.appendChild(act);

      if (showHint && picked === null) {
        var hb = document.createElement("div");
        hb.className = "kyc-gm-box kyc-gm-hint";
        hb.textContent = "💡 " + (isZh ? prob.hintZh : prob.hintEn);
        card.appendChild(hb);
      }

      if (picked !== null) {
        var eb = document.createElement("div");
        var isOk = picked === prob.ansIdx;
        eb.className = "kyc-gm-box " + (isOk ? "kyc-gm-exp-ok" : "kyc-gm-exp-no");
        var hdr = document.createElement("div");
        hdr.style.fontWeight = "900";
        hdr.style.marginBottom = "4px";
        hdr.textContent = isOk
          ? (isZh ? "🎉 精彩推論！奧數思路完全正確！" : "🎉 Brilliant deduction! Spot-on Olympiad reasoning!")
          : (isZh ? "🔍 差一點！一起看解題關鍵：" : "🔍 Almost! Here is the key insight:");
        var body = document.createElement("div");
        body.textContent = isZh ? prob.expZh : prob.expEn;
        eb.appendChild(hdr);
        eb.appendChild(body);
        card.appendChild(eb);
      }

      wrap.appendChild(card);
      antiOverlap.reposition();
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(mountWidget, 60);
    });
  } else {
    setTimeout(mountWidget, 60);
  }
})();
