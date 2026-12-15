(function () {
  "use strict";

  // 100% Traditional Chinese (zh-HK) curated passages — zero Simplified Chinese leaks, zero typos
  const PASSAGES = {
    zh: [
      "香港是一座充滿活力的國際都會，維多利亞港兩岸高樓林立，同時亦保留了約四成面積的郊野公園，讓市民在繁華都市與大自然之間取得平衡。",
      "學習打字講求正確指法與穩定節奏，初學時不必急於求快，先專注把準確率提升至九成五以上，速度自然會循序漸進地大幅提升。",
      "科學探究講求實證精神與公平測試，每次實驗只改變一個自變項，並把其餘控制變項保持一致，才能找出真正可靠的因果關係。",
      "太陽系共有八大行星，地球位於最適宜生命繁衍的宜居帶內，加上大氣層與磁場的雙重保護，使萬物得以在這顆藍色星球上生生不息。",
      "閱讀好書猶如與古今中外智者對話，每天抽出二十分鐘專心閱讀，既能累積豐富詞彙與寫作靈感，又能培養獨立思考與明辨是非的能力。",
      "保護環境由日常生活做起，實踐源頭減廢、自備水樽與環保袋、珍惜食水及節約用電，每個微小行動匯聚起來便能守護地球家園。",
      "數學並非枯燥的機械背誦，而是探索規律與鍛鍊邏輯思維的藝術，當你拆解難題並找到巧妙解法時，那份成功感無可比擬。",
      "在數碼時代做個精明公民，遇到網絡熱傳消息應先冷靜查證來源，切勿輕信未經證實的傳言，更要妥善保護個人私隱與密碼安全。",
      "時間管理講求分清輕重緩急，把每天最專注的黃金時段優先投放在重要目標上，並善用番茄工作法適時休息，學習效率定必事半功倍。",
      "團隊合作貴乎互補長短與互相尊重，當每位成員都能發揮個人所長並耐心聆聽不同意見，整個團隊便能激發出超越個人的集體智慧。"
    ],
    en: [
      "Consistent daily practice builds lasting skill; focus on accuracy first and speed will follow naturally.",
      "The purpose of education is to awaken curiosity, strengthen critical thinking, and inspire lifelong learning.",
      "Success is not final, failure is not fatal; it is the courage to continue that counts.",
      "A fair scientific test changes only one variable at a time while keeping every other condition constant.",
      "Setting clear goals is the first step in turning an ambitious idea into a visible achievement.",
      "Every great discovery begins with an honest question and the patience to observe carefully.",
      "Good habits formed early in life make a remarkable difference over months and years.",
      "Protect your digital privacy by using long, unique passphrases and verifying information before sharing.",
      "It always seems impossible until it is done, so take the first steady step today.",
      "Great teamwork combines diverse strengths, respectful listening, and a shared commitment to excellence."
    ]
  };

  const UI_COPY = {
    zh: {
      title: "⌨️ 中英文打字速度測試",
      subtitle: "繁體中文模式：請使用倉頡、速成、九方或拼音輸入法輸入上方段落，精準計算每分鐘字數（CPM）與準確率。",
      timeLabel: "時間 Time",
      speedLabel: "字速 CPM",
      secondaryLabel: "折合 WPM",
      accuracyLabel: "準確率",
      errorsLabel: "錯字數",
      startBtn: "重新開始",
      newBtn: "換一篇段落",
      nextLabel: "下一個目標字：",
      placeholder: "直接在此輸入上方繁體中文段落，輸入第一字即自動開始計時……",
      kbTitle: "🎹 即時鍵盤按鍵高亮",
      kbHint: "輸入時即時顯示按鍵反應（支援中文輸入法組字防誤判）",
      summaryHeading: "🎉 繁體中文打字測試完成！",
      footer: "專注準確率與穩定節奏，中英文打字速度自然穩步提升 · Education Engineering Portfolio"
    },
    en: {
      title: "⌨️ Bilingual Typing Speed Test",
      subtitle: "English Touch-Typing Mode: Follow the live blue key highlight below to measure your exact Net WPM, CPM, and accuracy.",
      timeLabel: "Time",
      speedLabel: "Net WPM",
      secondaryLabel: "CPM",
      accuracyLabel: "Accuracy",
      errorsLabel: "Errors",
      startBtn: "Restart",
      newBtn: "New Passage",
      nextLabel: "Next Key:",
      placeholder: "Start typing the passage above — timer begins automatically on your first keystroke...",
      kbTitle: "🎹 Live Keyboard Guide & Highlight",
      kbHint: "Blue = Next Key · Green = Correct · Red = Mistake",
      summaryHeading: "🎉 English Typing Test Complete!",
      footer: "Focus on accuracy and rhythm first — speed follows naturally · Education Engineering Portfolio"
    }
  };

  const KEYBOARD_ROWS = [
    [
      { code: "Digit1", label: "1" }, { code: "Digit2", label: "2" }, { code: "Digit3", label: "3" },
      { code: "Digit4", label: "4" }, { code: "Digit5", label: "5" }, { code: "Digit6", label: "6" },
      { code: "Digit7", label: "7" }, { code: "Digit8", label: "8" }, { code: "Digit9", label: "9" },
      { code: "Digit0", label: "0" }, { code: "Minus", label: "-" }, { code: "Backspace", label: "⌫", cls: "wide" }
    ],
    [
      { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" }, { code: "KeyE", label: "E" },
      { code: "KeyR", label: "R" }, { code: "KeyT", label: "T" }, { code: "KeyY", label: "Y" },
      { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" }, { code: "KeyO", label: "O" },
      { code: "KeyP", label: "P" }
    ],
    [
      { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" }, { code: "KeyD", label: "D" },
      { code: "KeyF", label: "F" }, { code: "KeyG", label: "G" }, { code: "KeyH", label: "H" },
      { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" }, { code: "KeyL", label: "L" },
      { code: "Semicolon", label: ";" }, { code: "Quote", label: "'" }
    ],
    [
      { code: "ShiftLeft", label: "Shift", cls: "xwide" },
      { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" }, { code: "KeyC", label: "C" },
      { code: "KeyV", label: "V" }, { code: "KeyB", label: "B" }, { code: "KeyN", label: "N" },
      { code: "KeyM", label: "M" }, { code: "Comma", label: "," }, { code: "Period", label: "." },
      { code: "Slash", label: "/" },
      { code: "ShiftRight", label: "Shift", cls: "xwide" }
    ],
    [
      { code: "Space", label: "Space", cls: "space" }
    ]
  ];

  const CHAR_TO_CODES = {
    " ": ["Space"],
    "-": ["Minus"],
    ";": ["Semicolon"],
    ":": ["ShiftLeft", "Semicolon"],
    "'": ["Quote"],
    "\"": ["ShiftLeft", "Quote"],
    ",": ["Comma"],
    ".": ["Period"],
    "/": ["Slash"],
    "?": ["ShiftLeft", "Slash"],
    "!": ["ShiftRight", "Digit1"]
  };

  function expectedKeyCodes(ch) {
    if (!ch) return [];
    if (CHAR_TO_CODES[ch]) return CHAR_TO_CODES[ch];
    if (/^[a-z]$/.test(ch)) return ["Key" + ch.toUpperCase()];
    if (/^[A-Z]$/.test(ch)) return ["ShiftLeft", "Key" + ch];
    if (/^[0-9]$/.test(ch)) return ["Digit" + ch];
    return [];
  }

  // DOM references
  const modeZhBtn = document.getElementById("modeZhBtn");
  const modeEnBtn = document.getElementById("modeEnBtn");
  const appTitle = document.getElementById("appTitle");
  const appSubtitle = document.getElementById("appSubtitle");
  const timeLabel = document.getElementById("timeLabel");
  const speedLabel = document.getElementById("speedLabel");
  const secondaryLabel = document.getElementById("cpmSubLabel");
  const accuracyLabel = document.getElementById("accuracyLabel");
  const errorsLabel = document.getElementById("errorsLabel");
  const nextTargetLabel = document.getElementById("nextTargetLabel");
  const nextCharBadge = document.getElementById("nextCharBadge");
  const imeNotice = document.getElementById("imeNotice");
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");
  const quoteElement = document.getElementById("quote");
  const inputElement = document.getElementById("input");
  const timeElement = document.getElementById("time");
  const wpmElement = document.getElementById("wpm");
  const secondarySpeedElement = document.getElementById("secondarySpeed");
  const accuracyElement = document.getElementById("accuracy");
  const errorsElement = document.getElementById("errors");
  const summarySection = document.getElementById("summary");
  const summaryHeading = document.getElementById("summaryHeading");
  const summaryText = document.getElementById("summaryText");
  const startButton = document.getElementById("startButton");
  const newQuoteButton = document.getElementById("newQuoteButton");
  const keyboardTitle = document.getElementById("keyboardTitle");
  const keyboardHint = document.getElementById("keyboardHint");
  const keyboardContainer = document.getElementById("keyboard");
  const footerText = document.getElementById("footerText");

  // State
  let mode = "zh";
  let lastPassageIdx = { zh: -1, en: -1 };
  let currentQuote = "";
  let quoteChars = [];
  let startPerfMs = null;
  let endPerfMs = null;
  let timerInterval = null;
  let isComposing = false;
  let prevValue = "";
  let correctChars = 0;
  let currentErrors = 0;
  let totalMistakes = 0;
  let finished = false;
  const keyElements = {};

  function buildKeyboard() {
    keyboardContainer.innerHTML = "";
    KEYBOARD_ROWS.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "kb-row";
      row.forEach((k) => {
        const keyEl = document.createElement("div");
        keyEl.className = "kb-key" + (k.cls ? " " + k.cls : "");
        keyEl.dataset.code = k.code;
        keyEl.textContent = k.label;
        rowEl.appendChild(keyEl);
        keyElements[k.code] = keyEl;
      });
      keyboardContainer.appendChild(rowEl);
    });
  }

  function clearNextKeyHighlights() {
    Object.keys(keyElements).forEach((code) => {
      keyElements[code].classList.remove("key-next");
    });
  }

  function highlightNextTarget(nextChar) {
    clearNextKeyHighlights();
    if (!nextChar) {
      nextCharBadge.textContent = "✓";
      return;
    }
    nextCharBadge.textContent = nextChar === " " ? "Space ␣" : nextChar;
    if (mode === "en") {
      const codes = expectedKeyCodes(nextChar);
      codes.forEach((c) => {
        if (keyElements[c]) keyElements[c].classList.add("key-next");
      });
    }
  }

  function pickPassage(langMode) {
    const list = PASSAGES[langMode];
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === lastPassageIdx[langMode]) {
      idx = (idx + 1) % list.length;
    }
    lastPassageIdx[langMode] = idx;
    return list[idx];
  }

  function renderQuote(quote) {
    quoteChars = Array.from(quote);
    quoteElement.innerHTML = "";
    const fragment = document.createDocumentFragment();
    quoteChars.forEach((ch, idx) => {
      const span = document.createElement("span");
      span.textContent = ch;
      if (idx === 0) span.classList.add("current");
      fragment.appendChild(span);
    });
    quoteElement.appendChild(fragment);
    progressFill.style.width = "0%";
    progressText.textContent = `0 / ${quoteChars.length}`;
    highlightNextTarget(quoteChars[0] || "");
  }

  function computeMetrics(elapsedSeconds, isFinal) {
    const safeElapsed = isFinal ? Math.max(elapsedSeconds, 0.1) : elapsedSeconds;
    const minutes = safeElapsed / 60;
    const readyForRate = isFinal || elapsedSeconds >= 0.25;
    const cpm = readyForRate && minutes > 0 ? Math.round(correctChars / minutes) : 0;
    const netWpm = readyForRate && minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    const totalAttempts = correctChars + totalMistakes;
    const accuracy = totalAttempts > 0
      ? Math.max(0, Math.min(100, Math.round((correctChars / totalAttempts) * 100)))
      : 100;
    return { cpm, netWpm, accuracy, elapsedSeconds: safeElapsed };
  }

  function updateStats(isFinal) {
    if (startPerfMs === null) {
      timeElement.textContent = "0.0s";
      wpmElement.textContent = "0";
      secondarySpeedElement.textContent = "0";
      accuracyElement.textContent = "100%";
      errorsElement.textContent = "0";
      return;
    }
    const nowMs = endPerfMs !== null ? endPerfMs : performance.now();
    const elapsedSeconds = Math.max(0, (nowMs - startPerfMs) / 1000);
    const m = computeMetrics(elapsedSeconds, !!isFinal);

    timeElement.textContent = `${elapsedSeconds.toFixed(1)}s`;
    if (mode === "zh") {
      wpmElement.textContent = `${m.cpm}`;
      secondarySpeedElement.textContent = `${m.netWpm}`;
    } else {
      wpmElement.textContent = `${m.netWpm}`;
      secondarySpeedElement.textContent = `${m.cpm}`;
    }
    accuracyElement.textContent = `${m.accuracy}%`;
    errorsElement.textContent = `${currentErrors}`;
  }

  function startTimer() {
    if (startPerfMs !== null) return;
    startPerfMs = performance.now();
    endPerfMs = null;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => updateStats(false), 50);
  }

  function resetRound(newText) {
    clearInterval(timerInterval);
    timerInterval = null;
    startPerfMs = null;
    endPerfMs = null;
    isComposing = false;
    prevValue = "";
    correctChars = 0;
    currentErrors = 0;
    totalMistakes = 0;
    finished = false;
    imeNotice.classList.add("hidden");
    summarySection.classList.add("hidden");

    if (newText) {
      currentQuote = pickPassage(mode);
    }
    renderQuote(currentQuote);
    inputElement.value = "";
    inputElement.disabled = false;
    updateStats(false);
  }

  function finishGame() {
    finished = true;
    endPerfMs = performance.now();
    clearInterval(timerInterval);
    timerInterval = null;
    updateStats(true);
    inputElement.disabled = true;
    clearNextKeyHighlights();
    nextCharBadge.textContent = "🏆";

    const elapsedSeconds = Math.max(0.1, (endPerfMs - startPerfMs) / 1000);
    const m = computeMetrics(elapsedSeconds, true);

    if (mode === "zh") {
      summaryText.textContent =
        `用時 ${elapsedSeconds.toFixed(1)} 秒 · 字速 ${m.cpm} 字/分 (CPM) · 折合 ${m.netWpm} WPM · ` +
        `準確率 ${m.accuracy}% · 累計修正錯字 ${totalMistakes} 次。`;
    } else {
      summaryText.textContent =
        `Finished in ${elapsedSeconds.toFixed(1)}s · Net Speed ${m.netWpm} WPM (${m.cpm} CPM) · ` +
        `Accuracy ${m.accuracy}% · Total mistakes ${totalMistakes}.`;
    }
    summarySection.classList.remove("hidden");
  }

  function evaluateInput(fromCompositionEnd) {
    if (finished) return;
    if (isComposing) return;

    let raw = inputElement.value;
    let typed = Array.from(raw);
    if (typed.length > quoteChars.length) {
      typed = typed.slice(0, quoteChars.length);
      raw = typed.join("");
      inputElement.value = raw;
    }

    if (typed.length > 0 && startPerfMs === null) {
      startTimer();
    }

    // Track newly typed mistakes cleanly (ignoring deletions / IME intermediate state)
    const prevChars = Array.from(prevValue);
    if (typed.length > prevChars.length || fromCompositionEnd) {
      const startCheck = fromCompositionEnd ? Math.min(prevChars.length, typed.length) : prevChars.length;
      for (let i = startCheck; i < typed.length; i++) {
        if (typed[i] !== quoteChars[i]) {
          totalMistakes += 1;
        }
      }
    }
    prevValue = raw;

    const spans = quoteElement.querySelectorAll("span");
    correctChars = 0;
    currentErrors = 0;

    spans.forEach((span, idx) => {
      span.classList.remove("correct", "incorrect", "current");
      if (idx < typed.length) {
        if (typed[idx] === quoteChars[idx]) {
          span.classList.add("correct");
          correctChars += 1;
        } else {
          span.classList.add("incorrect");
          currentErrors += 1;
        }
      }
    });

    const nextIdx = typed.length;
    if (spans[nextIdx]) {
      spans[nextIdx].classList.add("current");
    }

    const pct = quoteChars.length > 0 ? Math.min(100, Math.round((correctChars / quoteChars.length) * 100)) : 0;
    progressFill.style.width = `${pct}%`;
    progressText.textContent = `${correctChars} / ${quoteChars.length}`;
    highlightNextTarget(quoteChars[nextIdx] || "");

    updateStats(false);

    if (typed.length === quoteChars.length && currentErrors === 0) {
      finishGame();
    }
  }

  function applyMode(nextMode) {
    mode = nextMode === "en" ? "en" : "zh";
    document.documentElement.lang = mode === "zh" ? "zh-HK" : "en";
    modeZhBtn.classList.toggle("active", mode === "zh");
    modeEnBtn.classList.toggle("active", mode === "en");

    const c = UI_COPY[mode];
    appTitle.textContent = c.title;
    appSubtitle.textContent = c.subtitle;
    timeLabel.textContent = c.timeLabel;
    speedLabel.textContent = c.speedLabel;
    secondaryLabel.textContent = c.secondaryLabel;
    accuracyLabel.textContent = c.accuracyLabel;
    errorsLabel.textContent = c.errorsLabel;
    startButton.textContent = c.startBtn;
    newQuoteButton.textContent = c.newBtn;
    nextTargetLabel.textContent = c.nextLabel;
    inputElement.placeholder = c.placeholder;
    keyboardTitle.textContent = c.kbTitle;
    keyboardHint.textContent = c.kbHint;
    summaryHeading.textContent = c.summaryHeading;
    footerText.textContent = c.footer;

    resetRound(true);
  }

  // Event bindings
  modeZhBtn.addEventListener("click", () => {
    applyMode("zh");
    inputElement.focus();
  });
  modeEnBtn.addEventListener("click", () => {
    applyMode("en");
    inputElement.focus();
  });
  startButton.addEventListener("click", () => {
    resetRound(false);
    inputElement.focus();
  });
  newQuoteButton.addEventListener("click", () => {
    resetRound(true);
    inputElement.focus();
  });

  inputElement.addEventListener("compositionstart", () => {
    isComposing = true;
    imeNotice.classList.remove("hidden");
    if (startPerfMs === null && !finished) {
      startTimer();
    }
  });
  inputElement.addEventListener("compositionend", () => {
    isComposing = false;
    imeNotice.classList.add("hidden");
    evaluateInput(true);
  });
  inputElement.addEventListener("input", () => evaluateInput(false));

  inputElement.addEventListener("keydown", (ev) => {
    const keyEl = keyElements[ev.code];
    if (!keyEl) return;
    keyEl.classList.remove("key-pressed", "key-ok", "key-bad");
    if (mode === "en" && !isComposing && ev.key && ev.key.length === 1) {
      const nextChar = quoteChars[Array.from(inputElement.value).length];
      if (nextChar !== undefined) {
        keyEl.classList.add(ev.key === nextChar ? "key-ok" : "key-bad");
      } else {
        keyEl.classList.add("key-pressed");
      }
    } else {
      keyEl.classList.add("key-pressed");
    }
  });

  window.addEventListener("keyup", (ev) => {
    const keyEl = keyElements[ev.code];
    if (!keyEl) return;
    keyEl.classList.remove("key-pressed", "key-ok", "key-bad");
  });

  // Expose pure calculation helper for verification/testing
  window.__TYPING_TEST__ = {
    PASSAGES,
    computeMetrics,
    expectedKeyCodes
  };

  buildKeyboard();
  applyMode("zh");
})();
