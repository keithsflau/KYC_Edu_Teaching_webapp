import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBasket,
  DoorOpen,
  List,
  Star,
  Trophy,
  Play,
  Check,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Home,
  Volume2,
  Mic,
  Flame,
  BookOpen,
  GraduationCap,
  EyeOff,
  Eye
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- DATA ---
const LEVELS = [
  {
    id: 'entrance',
    title: 'Arrival',
    tier: 'Core',
    color: 'bg-blue-500',
    words: [
      { word: 'supermarket', pos: 'n.', hint: 'A very big self-service shop', context: 'We pushed a cart down every aisle of the ______ to buy groceries.', root: 'super- (above/great) + market', icon: <span className="text-6xl">🏪</span> },
      { word: 'entrance', pos: 'n.', hint: 'The way into a building or venue', context: 'Meet me by the main ______ before the concert begins.', root: 'enter + -ance (noun)', icon: <DoorOpen size={64} className="text-blue-600" /> },
      { word: 'trolley', pos: 'n.', hint: 'Wheeled cart used for carrying groceries', context: 'She loaded fruit and cereal into the shopping ______.', root: 'British English term (US: cart)', icon: <span className="text-6xl">🛒</span> },
      { word: 'customer', pos: 'n.', hint: 'A person who buys goods or services', context: 'The store clerk greeted every ______ politely.', root: 'custom (habit) + -er', icon: <span className="text-6xl">👤</span> },
      { word: 'receipt', pos: 'n.', hint: 'Printed proof showing what you paid', context: 'Keep your ______ in case you need to exchange the item.', root: 'Latin recipere (to receive); silent "p"', icon: <List size={64} className="text-indigo-600" /> },
      { word: 'wallet', pos: 'n.', hint: 'A small folding case for money and cards', context: 'He checked his ______ to make sure he had his Octopus card.', root: 'Middle English walet (bag)', icon: <span className="text-6xl">👛</span> },
    ]
  },
  {
    id: 'produce',
    title: 'Fresh Market',
    tier: 'Core',
    color: 'bg-green-600',
    words: [
      { word: 'vegetable', pos: 'n.', hint: 'Edible plant food rich in fibre and vitamins', context: 'Spinach is a leafy green ______ packed with iron.', root: 'Latin vegetare (to grow)', icon: <span className="text-6xl">🥦</span> },
      { word: 'broccoli', pos: 'n.', hint: 'Green tree-like cruciferous vegetable', context: 'Steamed ______ retains more vitamin C than boiled.', root: 'Italian brocco (sprout)', icon: <span className="text-6xl">🥦</span> },
      { word: 'cucumber', pos: 'n.', hint: 'Crisp, long green salad vegetable', context: 'Thin slices of ______ made the sandwich refreshing.', root: 'Latin cucumis', icon: <span className="text-6xl">🥒</span> },
      { word: 'cauliflower', pos: 'n.', hint: 'White flowering-head vegetable', context: 'Roasted ______ has a mildly sweet, nutty flavour.', root: 'Latin caulis (cabbage) + flower', icon: <span className="text-6xl">🥬</span> },
      { word: 'pineapple', pos: 'n.', hint: 'Spiky tropical fruit with tangy yellow flesh', context: 'Hong Kong ______ buns are named after their criss-cross crust.', root: 'pine (cone) + apple', icon: <span className="text-6xl">🍍</span> },
      { word: 'strawberry', pos: 'n.', hint: 'Fragrant red berry dotted with tiny seeds', context: 'Fresh ______ jam was spread on warm toast.', root: 'straw + berry', icon: <span className="text-6xl">🍓</span> },
      { word: 'watermelon', pos: 'n.', hint: 'Large summer fruit with juicy red flesh', context: 'Chilled ______ is over ninety percent water.', root: 'water + melon', icon: <span className="text-6xl">🍉</span> },
      { word: 'mushroom', pos: 'n.', hint: 'An edible fungus grown in damp shade', context: 'Shiitake ______s add umami depth to soup.', root: 'Old French mousseron', icon: <span className="text-6xl">🍄</span> },
    ]
  },
  {
    id: 'bakery',
    title: 'The Bakery',
    tier: 'Core',
    color: 'bg-amber-500',
    words: [
      { word: 'bakery', pos: 'n.', hint: 'Shop where bread, tarts, and pastries are baked', context: 'The aroma of freshly baked bread drifted from the ______.', root: 'bake + -ery (place)', icon: <span className="text-6xl">🥐</span> },
      { word: 'croissant', pos: 'n.', hint: 'Flaky French pastry shaped like a crescent moon', context: 'Layers of butter give a ______ its crisp golden crust.', root: 'French croissant (crescent)', icon: <span className="text-6xl">🥐</span> },
      { word: 'sandwich', pos: 'n.', hint: 'Two slices of bread with savoury filling between', context: 'He packed a tuna ______ for the school picnic.', root: 'Named after the 4th Earl of Sandwich', icon: <span className="text-6xl">🥪</span> },
      { word: 'biscuit', pos: 'n.', hint: 'Small flat crisp baked treat', context: 'Grandma offered us tea and a ginger ______.', root: 'French bis (twice) + cuit (cooked)', icon: <span className="text-6xl">🍪</span> },
      { word: 'doughnut', pos: 'n.', accept: ['doughnut', 'donut'], hint: 'Ring-shaped fried or baked sweet cake', context: 'The glazed ______ had a soft, airy centre.', root: 'dough + nut', icon: <span className="text-6xl">🍩</span> },
      { word: 'baguette', pos: 'n.', hint: 'Long narrow French loaf with a crisp crust', context: 'They tore pieces off a warm ______ to dip in olive oil.', root: 'French baguette (wand/rod)', icon: <span className="text-6xl">🥖</span> },
      { word: 'delicious', pos: 'adj.', hint: 'Highly pleasant to the sense of taste', context: 'The chef prepared a ______ three-course meal.', root: 'Latin deliciae (delight) + -ous', icon: <span className="text-6xl">😋</span> },
      { word: 'pastries', pos: 'n. (pl.)', hint: 'Sweet or savoury baked goods made from dough', context: 'The display case was filled with flaky egg tarts and ______.', root: 'paste + -ry (plural -ies)', icon: <span className="text-6xl">🥧</span> },
    ]
  },
  {
    id: 'fridge',
    title: 'Cold Storage',
    tier: 'Core',
    color: 'bg-cyan-600',
    words: [
      { word: 'refrigerator', pos: 'n.', hint: 'Electrical appliance that keeps perishable food cold', context: 'Store fresh milk in the ______ below 4 degrees Celsius.', root: 're- + Latin frigus (cold) + -ator', icon: <span className="text-6xl">❄️</span> },
      { word: 'yoghurt', pos: 'n.', accept: ['yoghurt', 'yogurt'], hint: 'Thick cultured dairy food made by fermenting milk', context: 'Beneficial bacteria turn warm milk into creamy ______.', root: 'Turkish yoğurt', icon: <span className="text-6xl">🥣</span> },
      { word: 'margarine', pos: 'n.', hint: 'Plant-oil spread used as a butter substitute', context: 'Vegan bakers often choose plant-based ______ over butter.', root: 'Greek margaron (pearl)', icon: <span className="text-6xl">🧈</span> },
      { word: 'sausage', pos: 'n.', hint: 'Seasoned minced meat encased in a cylindrical skin', context: 'Processed meats like ______ are high in sodium.', root: 'Latin salsus (salted)', icon: <span className="text-6xl">🌭</span> },
      { word: 'cheese', pos: 'n.', hint: 'Dairy food formed from pressed curds of milk', context: 'Aged cheddar ______ develops a sharp flavour.', root: 'Latin caseus', icon: <span className="text-6xl">🧀</span> },
      { word: 'smoothie', pos: 'n.', hint: 'Thick beverage made from blended fruit and milk', context: 'A mango-banana ______ gives quick energy after sports.', root: 'smooth + -ie', icon: <span className="text-6xl">🥤</span> },
      { word: 'frozen', pos: 'adj.', hint: 'Preserved below zero degrees Celsius as solid ice', context: 'Flash-______ peas lock in nutrients immediately after harvest.', root: 'Past participle of freeze', icon: <span className="text-6xl">🧊</span> },
    ]
  },
  {
    id: 'pantry',
    title: 'Pantry & Household',
    tier: 'Core',
    color: 'bg-purple-600',
    words: [
      { word: 'spaghetti', pos: 'n.', hint: 'Long slender cylindrical Italian pasta', context: 'Boil the ______ until it is al dente, or firm to the bite.', root: 'Italian spago (twine) + -etti', icon: <span className="text-6xl">🍝</span> },
      { word: 'mayonnaise', pos: 'n.', hint: 'Creamy emulsion sauce made from egg yolk and oil', context: 'Whisking oil slowly into egg yolk forms smooth ______.', root: 'French mayonnaise', icon: <span className="text-6xl">🏺</span> },
      { word: 'vinegar', pos: 'n.', hint: 'Acidic fermented liquid used in cooking and pickling', context: 'Adding ______ to baking soda causes a vigorous fizz.', root: 'French vin (wine) + aigre (sour)', icon: <span className="text-6xl">🍶</span> },
      { word: 'detergent', pos: 'n.', hint: 'Cleaning agent that lifts grease and dirt from fabrics', context: 'Biodegradable laundry ______ is gentler on waterways.', root: 'Latin detergere (to wipe away)', icon: <span className="text-6xl">🧼</span> },
      { word: 'cashier', pos: 'n.', hint: 'Staff member who scans purchases and handles payment', context: 'The ______ thanked us and handed back our change.', root: 'French caissier (treasurer/cash-box)', icon: <span className="text-6xl">👩‍💼</span> },
      { word: 'medicine', pos: 'n.', hint: 'Substance prescribed to treat or prevent illness', context: 'Always follow the dosage instructions on your ______ label.', root: 'Latin medicina (healing art)', icon: <span className="text-6xl">💊</span> },
      { word: 'necessary', pos: 'adj.', hint: 'Essential and impossible to do without', context: 'Comparing unit prices is ______ for budgeting wisely.', root: 'Latin necesse (unavoidable); one c, two s', icon: <Check size={64} className="text-green-600" /> },
      { word: 'nutrition', pos: 'n.', hint: 'The process of obtaining food needed for health and growth', context: 'Reading the ______ label reveals hidden sugar and trans fats.', root: 'Latin nutrire (to nourish) + -tion', icon: <span className="text-6xl">🥗</span> },
    ]
  },
  {
    id: 'gifted_stem',
    title: 'Gifted STEM & Science',
    tier: 'Gifted',
    color: 'bg-emerald-600',
    words: [
      { word: 'hypothesis', pos: 'n.', hint: 'A testable scientific prediction before an experiment', context: 'Before heating the solution, the team wrote a clear ______.', root: 'Greek hypo- (under) + thesis (placing)', icon: <span className="text-6xl">🔬</span> },
      { word: 'photosynthesis', pos: 'n.', hint: 'Process by which green plants convert light into glucose', context: 'Chlorophyll absorbs sunlight to drive ______ in leaves.', root: 'Greek photo- (light) + synthesis (putting together)', icon: <span className="text-6xl">🌿</span> },
      { word: 'sustainability', pos: 'n.', hint: 'Meeting present needs without harming future generations', context: 'Solar microgrids improve long-term urban ______.', root: 'sustain + -able + -ity', icon: <span className="text-6xl">♻️</span> },
      { word: 'equilibrium', pos: 'n.', hint: 'A state of physical or chemical balance between opposing forces', context: 'The seesaw reached ______ when clockwise and anticlockwise moments matched.', root: 'Latin aequi- (equal) + libra (balance)', icon: <span className="text-6xl">⚖️</span> },
      { word: 'biodiversity', pos: 'n.', hint: 'The variety of living species within an ecosystem', context: 'Protecting Hong Kong wetlands preserves vital coastal ______.', root: 'Greek bio- (life) + Latin diversus (varied)', icon: <span className="text-6xl">🦋</span> },
      { word: 'phenomenon', pos: 'n.', hint: 'An observable event or fact, especially a remarkable one', context: 'A total solar eclipse is a rare astronomical ______.', root: 'Greek phainomenon (thing appearing to view)', icon: <span className="text-6xl">🌌</span> },
      { word: 'evaporation', pos: 'n.', hint: 'Phase change from liquid to vapour below boiling point', context: 'Warm winds accelerate ______ from the reservoir surface.', root: 'e- (out) + Latin vapor (steam) + -ation', icon: <span className="text-6xl">💧</span> },
      { word: 'algorithm', pos: 'n.', hint: 'A finite step-by-step procedure for solving a problem', context: 'Binary search is a faster ______ than checking items one by one.', root: 'Named after Persian mathematician al-Khwarizmi', icon: <span className="text-6xl">💻</span> },
    ]
  },
  {
    id: 'gifted_literary',
    title: 'Gifted Literary & Debate',
    tier: 'Gifted',
    color: 'bg-rose-600',
    words: [
      { word: 'perspective', pos: 'n.', hint: 'A particular attitude toward or way of regarding something', context: 'Reading primary sources from both sides broadened our historical ______.', root: 'Latin per- (through) + specere (to look)', icon: <span className="text-6xl">🔭</span> },
      { word: 'perseverance', pos: 'n.', hint: 'Steadfast determination despite difficulty or delay', context: 'Winning the Olympiad required months of quiet ______.', root: 'Latin perseverare (persist strictly)', icon: <span className="text-6xl">🏔️</span> },
      { word: 'ambiguous', pos: 'adj.', hint: 'Open to more than one interpretation; unclear in meaning', context: 'A well-written law avoids ______ wording that causes disputes.', root: 'Latin ambi- (both ways) + agere (drive)', icon: <span className="text-6xl">❓</span> },
      { word: 'eloquent', pos: 'adj.', hint: 'Fluent, expressive, and persuasive in speaking or writing', context: 'Her ______ speech convinced the judges to support the motion.', root: 'Latin e- (out) + loqui (to speak)', icon: <span className="text-6xl">🎙️</span> },
      { word: 'consequence', pos: 'n.', hint: 'A result or effect of an earlier action or decision', context: 'Reduced local rainfall is a devastating ______ of deforestation.', root: 'Latin con- (together) + sequi (to follow)', icon: <span className="text-6xl">🎯</span> },
      { word: 'metaphor', pos: 'n.', hint: 'Figure of speech describing one thing directly as another', context: '"Time is a thief" is a classic literary ______.', root: 'Greek meta- (across) + pherein (to carry)', icon: <span className="text-6xl">✒️</span> },
      { word: 'resilience', pos: 'n.', hint: 'The capacity to recover quickly from setbacks or adversity', context: 'After the typhoon, the community showed remarkable ______.', root: 'Latin re- (back) + salire (to leap)', icon: <span className="text-6xl">🌱</span> },
      { word: 'collaborate', pos: 'v.', hint: 'To work jointly with others toward a shared intellectual goal', context: 'Engineers and biologists ______ to design coral reef tiles.', root: 'Latin col- (together) + laborare (to work)', icon: <span className="text-6xl">🤝</span> },
    ]
  }
];

// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-xl overflow-hidden ${className}`}>
    {children}
  </div>
);

const Button = ({ onClick, children, className = "", variant = "primary", disabled = false }) => {
  const baseStyle = "px-5 py-3 rounded-xl font-bold text-base sm:text-lg flex items-center justify-center gap-2 transition-all";
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200",
    secondary: "bg-white text-indigo-600 border-2 border-indigo-100 hover:bg-indigo-50",
    success: "bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-200",
    danger: "bg-red-500 text-white hover:bg-red-600",
    gifted: "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-200",
  };

  return (
    <motion.button
      whileHover={!disabled ? { y: -2, scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </motion.button>
  );
};

// --- GAME LOGIC ---

export default function App() {
  const [gameState, setGameState] = useState('menu'); // menu, playing, level_complete, victory
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState(null); // 'correct', 'incorrect'
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [eliteMode, setEliteMode] = useState(false); // Hides letter count boxes & shows academic cloze sentence
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showRoot, setShowRoot] = useState(false);

  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const currentLevel = LEVELS[currentLevelIdx];
  const currentWord = currentLevel?.words?.[currentWordIdx] || currentLevel?.words?.[0];

  const speak = (text) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-GB';
      utterance.rate = 0.85;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  };

  const startListening = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Please use Chrome, Edge or Safari for Voice Input!");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-GB';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const cleanTranscript = transcript.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
      setUserInput(cleanTranscript);
      setTimeout(() => checkAnswer(cleanTranscript), 450);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  useEffect(() => {
    if (gameState === 'playing' && !isTransitioning && currentWord) {
      const t = setTimeout(() => {
        if (!isListening) inputRef.current?.focus();
        speak(currentWord.word);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [currentWordIdx, currentLevelIdx, gameState, isTransitioning]);

  const playSuccess = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#F59E0B', '#3B82F6']
      });
      speak("Excellent!");
    } catch (_) {}
  };

  const checkAnswer = (overrideInput = null) => {
    if (isTransitioning || !currentWord) return;

    const accepted = (currentWord.accept || [currentWord.word]).map(w => w.toLowerCase());
    const inputToCheck = (overrideInput ?? userInput).toLowerCase().trim();

    if (accepted.includes(inputToCheck)) {
      const nextStreak = streak + 1;
      const basePts = eliteMode ? 20 : 10;
      const bonus = Math.min(20, Math.floor(nextStreak / 3) * 5);
      const penalty = Math.min(basePts - 5, hintsUsed * 2);
      setFeedback('correct');
      setScore(s => s + Math.max(5, basePts + bonus - penalty));
      setStreak(nextStreak);
      setBestStreak(b => Math.max(b, nextStreak));
      playSuccess();
      setIsTransitioning(true);

      setTimeout(() => {
        nextWord();
      }, 1400);
    } else {
      setFeedback('incorrect');
      setStreak(0);
      setTimeout(() => setFeedback(null), 900);
      if (!overrideInput) inputRef.current?.select();
      speak("Try again");
    }
  };

  const revealProgressiveHint = () => {
    if (isTransitioning || !currentWord) return;
    const target = currentWord.word;
    // Find longest matching prefix of userInput
    let matchLen = 0;
    const lowerIn = userInput.toLowerCase();
    const lowerTarget = target.toLowerCase();
    while (matchLen < lowerIn.length && matchLen < lowerTarget.length && lowerIn[matchLen] === lowerTarget[matchLen]) {
      matchLen++;
    }
    const nextLen = Math.min(target.length - 1, Math.max(1, matchLen + 1));
    setUserInput(target.slice(0, nextLen));
    setHintsUsed(h => h + 1);
    setShowRoot(true);
    inputRef.current?.focus();
  };

  const nextWord = () => {
    setFeedback(null);
    setUserInput('');
    setHintsUsed(0);
    setShowRoot(false);
    setIsTransitioning(false);

    if (currentWordIdx + 1 < currentLevel.words.length) {
      setCurrentWordIdx(c => c + 1);
    } else {
      if (currentLevelIdx + 1 < LEVELS.length) {
        setGameState('level_complete');
        speak(`Level Complete! Next is ${LEVELS[currentLevelIdx + 1].title}`);
      } else {
        setGameState('victory');
        speak("Congratulations! You mastered every vocabulary tier!");
      }
    }
  };

  const startAtLevel = (idx, gifted = false) => {
    setCurrentLevelIdx(idx);
    setCurrentWordIdx(0);
    setUserInput('');
    setFeedback(null);
    setHintsUsed(0);
    setShowRoot(false);
    setIsTransitioning(false);
    setEliteMode(gifted);
    setGameState('playing');
  };

  const nextLevel = () => {
    setCurrentLevelIdx(c => c + 1);
    setCurrentWordIdx(0);
    setHintsUsed(0);
    setShowRoot(false);
    setGameState('playing');
  };

  const resetGame = () => {
    setGameState('menu');
    setCurrentLevelIdx(0);
    setCurrentWordIdx(0);
    setScore(0);
    setStreak(0);
    setUserInput('');
    setFeedback(null);
    setHintsUsed(0);
    setShowRoot(false);
    setIsTransitioning(false);
  };

  // --- RENDERS ---

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-100 to-slate-200">
        <Card className="max-w-2xl w-full p-6 sm:p-8 text-center space-y-6 bg-white/90 backdrop-blur-sm border border-white/40">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500">
            <a href="../../index.html" className="hover:text-indigo-600 transition-colors">← Primary English</a>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Gifted &amp; Elite Edition</span>
          </div>

          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto text-indigo-600 shadow-inner">
            <GraduationCap size={44} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-800 mb-2 tracking-tight">English Vocabulary Studio</h1>
            <p className="text-slate-600 text-base sm:text-lg">
              Choose a themed track — from <span className="font-bold text-indigo-600">Core Everyday</span> to <span className="font-bold text-emerald-700">Gifted STEM &amp; Literary Debate</span> with cloze context &amp; Greek/Latin roots!
            </p>
          </div>

          {/* Elite Blind Spelling Toggle */}
          <div className="flex items-center justify-center gap-3 bg-slate-100 p-3 rounded-xl text-sm">
            <button
              onClick={() => setEliteMode(e => !e)}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${eliteMode ? 'bg-rose-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200'}`}
            >
              {eliteMode ? <EyeOff size={16} /> : <Eye size={16} />}
              {eliteMode ? 'Elite Blind Mode ON (No Letter Boxes, 2× Pts)' : 'Standard Mode (Show Letter Boxes)'}
            </button>
          </div>

          {/* Level Picker Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {LEVELS.map((lvl, idx) => (
              <button
                key={lvl.id}
                onClick={() => startAtLevel(idx, eliteMode || lvl.tier === 'Gifted')}
                className={`p-4 rounded-xl border-2 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-between ${
                  lvl.tier === 'Gifted'
                    ? 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-500'
                    : 'border-slate-200 bg-white hover:border-indigo-400'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full text-white ${lvl.color}`}>
                      {lvl.tier}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{lvl.words.length} words</span>
                  </div>
                  <div className="font-bold text-slate-800 text-base mt-1">{lvl.title}</div>
                </div>
                <Play size={20} className={lvl.tier === 'Gifted' ? 'text-emerald-600' : 'text-indigo-500'} />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Button onClick={() => startAtLevel(0, false)} className="w-full py-3.5">
              <Play size={20} fill="currentColor" /> Full Quest (Core → Gifted)
            </Button>
            <Button variant="gifted" onClick={() => startAtLevel(5, true)} className="w-full py-3.5">
              <Sparkles size={20} /> Jump to Gifted STEM &amp; Literary
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (gameState === 'victory') {
    return (
      <div className="min-h-screen bg-indigo-600 flex flex-col items-center justify-center p-4 text-white">
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="text-center space-y-8 max-w-lg w-full"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-white/20 blur-3xl rounded-full -z-10"
            />
            <Trophy size={120} className="mx-auto text-yellow-300 drop-shadow-lg" />
          </div>

          <div>
            <h1 className="text-5xl font-black mb-2">Master Lexicographer!</h1>
            <p className="text-xl text-indigo-100">Best Streak: {bestStreak} in a row</p>
          </div>

          <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 shadow-2xl">
            <p className="text-sm uppercase tracking-widest font-bold opacity-75 mb-2">Total Score</p>
            <p className="text-7xl font-black text-white">{score}</p>
          </div>

          <Button onClick={resetGame} variant="secondary" className="w-full py-4 text-xl font-bold">
            <RefreshCw size={24} /> Choose Another Track
          </Button>
        </motion.div>
      </div>
    );
  }

  if (gameState === 'level_complete') {
    return (
      <div className={`min-h-screen ${currentLevel.color} flex flex-col items-center justify-center p-4 text-white transition-colors duration-500`}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-sm"
        >
          <Card className="p-8 text-center space-y-6 bg-white/95 backdrop-blur shadow-2xl">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-inner">
              <Check size={48} strokeWidth={4} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">{currentLevel.title} Clear!</h2>
              <p className="text-slate-500">Score: {score} · Streak: {streak}</p>
            </div>
            <Button onClick={nextLevel} variant="success" className="w-full py-4 text-xl">
              Next: {LEVELS[currentLevelIdx + 1]?.title} <ArrowRight size={24} />
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  // PLAYING STATE
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Header */}
      <div className="bg-white px-4 py-3 shadow-sm border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={resetGame} className="!p-2 aspect-square !rounded-lg">
            <Home size={20} />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-800 leading-tight text-sm sm:text-base">{currentLevel.title}</h2>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full text-white ${currentLevel.color}`}>{currentLevel.tier}</span>
            </div>
            <div className="flex gap-1 mt-1">
              {currentLevel.words.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 w-4 sm:w-6 rounded-full transition-all duration-300 
                    ${idx < currentWordIdx ? 'bg-indigo-600' : idx === currentWordIdx ? 'bg-indigo-400 animate-pulse' : 'bg-slate-200'}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEliteMode(e => !e)}
            className={`hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border ${eliteMode ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
            title="Toggle Elite Blind Mode (hides letter count boxes)"
          >
            {eliteMode ? <EyeOff size={14} /> : <Eye size={14} />}
            {eliteMode ? 'Elite' : 'Standard'}
          </button>
          {streak > 1 && (
            <div className="flex items-center gap-1 font-mono font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-200 text-sm">
              <Flame size={16} /> {streak}
            </div>
          )}
          <div className="flex items-center gap-1.5 font-mono font-bold text-indigo-600 bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100 shadow-sm">
            <Star size={18} fill="currentColor" className="text-amber-400" />
            <span className="text-base sm:text-lg">{score}</span>
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 max-w-2xl w-full mx-auto p-4 flex flex-col items-center justify-center gap-6">
        {/* Card */}
        <AnimatePresence mode='wait'>
          <motion.div
            key={`${currentLevel.id}-${currentWord.word}`}
            initial={{ y: 20, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="w-full relative"
          >
            <Card className="p-6 sm:p-8 flex flex-col items-center gap-5 border-b-8 border-slate-200 shadow-xl relative">
              {/* Sound Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => speak(currentWord.word)}
                className="absolute top-4 right-4 p-3 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors shadow-sm"
                title="Listen to pronunciation"
              >
                <Volume2 size={24} />
              </motion.button>

              <div
                className="w-28 h-28 sm:w-36 sm:h-36 bg-slate-50 rounded-full flex items-center justify-center shadow-inner border-2 border-slate-100 overflow-hidden relative cursor-pointer"
                onClick={() => speak(currentWord.word)}
              >
                <div className="absolute inset-0 bg-blue-500/5 rounded-full" />
                {currentWord.icon}
              </div>

              <div className="space-y-3 text-center w-full">
                <p className="text-slate-700 text-lg sm:text-xl font-bold leading-snug">
                  {currentWord.pos && (
                    <span className="inline-block mr-2 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide rounded-full bg-indigo-100 text-indigo-700 align-middle">
                      {currentWord.pos}
                    </span>
                  )}
                  "{currentWord.hint}"
                </p>
                {currentWord.context && (
                  <p className="text-sm sm:text-base text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 leading-relaxed">
                    <span className="font-bold text-indigo-600 mr-1.5">Context:</span>
                    {currentWord.context}
                  </p>
                )}
                {(showRoot || feedback === 'correct') && currentWord.root && (
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-full font-medium">
                    <BookOpen size={14} /> Etymology: {currentWord.root}
                  </div>
                )}
              </div>

              {/* Word Placeholder (hidden in Elite Blind Mode until correct) */}
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 text-2xl sm:text-4xl font-mono font-bold uppercase min-h-[3.5rem] items-center">
                {feedback === 'correct' ? (
                  <motion.div
                    initial={{ scale: 0.8 }} animate={{ scale: 1.08 }}
                    className="text-green-600 tracking-wide"
                  >
                    {currentWord.word}
                  </motion.div>
                ) : eliteMode ? (
                  <div className="text-sm font-sans font-semibold text-rose-500 bg-rose-50 px-4 py-2 rounded-full border border-rose-200">
                    Elite Blind Mode — spell from audio, definition &amp; context
                  </div>
                ) : (
                  currentWord.word.split('').map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span className={`w-7 sm:w-9 h-10 sm:h-12 flex items-center justify-center rounded-lg border-2 
                          ${userInput[i] ? 'border-indigo-300 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-slate-50 text-slate-300'}
                          transition-all duration-150
                        `}>
                        {userInput[i] || ''}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Input Area */}
        <div className="w-full max-w-md space-y-4">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => {
                if (isTransitioning) return;
                setUserInput(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') checkAnswer();
              }}
              disabled={isTransitioning}
              placeholder="Type or say the word..."
              className={`w-full text-center text-2xl p-4 pr-14 rounded-2xl border-4 focus:outline-none transition-all shadow-sm
                ${feedback === 'incorrect'
                  ? 'border-red-300 bg-red-50 text-red-600 placeholder-red-300'
                  : feedback === 'correct'
                    ? 'border-green-300 bg-green-50 text-green-600'
                    : isListening
                      ? 'border-red-400 ring-4 ring-red-100'
                      : 'border-indigo-100 focus:border-indigo-400 focus:shadow-indigo-100'
                }
              `}
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
            />

            {/* Mic Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={startListening}
              className={`absolute right-2 top-2 bottom-2 aspect-square rounded-xl transition-all flex items-center justify-center
                ${isListening ? 'bg-red-500 text-white animate-pulse shadow-red-200 shadow-lg' : 'bg-slate-100 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}
              `}
              title="Click to Speak"
            >
              <Mic size={24} />
            </motion.button>

            {isListening && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="absolute -bottom-7 left-0 right-0 text-center text-red-500 font-bold flex items-center justify-center gap-2 text-sm"
              >
                <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" /> Listening...
              </motion.div>
            )}

            {feedback === 'incorrect' && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                className="absolute -bottom-7 left-0 right-0 text-center text-red-500 font-bold text-sm"
              >
                Not quite — check the spelling or click Hint for etymology!
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <Button variant="secondary" onClick={revealProgressiveHint} disabled={isTransitioning} className="py-3.5">
              Hint + Root 💡
            </Button>
            <Button onClick={() => checkAnswer()} disabled={isTransitioning || !userInput.trim()} className="py-3.5">
              Check It! ✨
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
