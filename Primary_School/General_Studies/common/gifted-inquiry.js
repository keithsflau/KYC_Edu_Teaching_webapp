(function () {
  "use strict";
  if (window.__KYC_GS_INQUIRY_MOUNTED__) return;

  // Activate only inside Primary General Studies topic folders: .../General_Studies/P[1-6]/<topic>/...
  var pathMatch = decodeURIComponent(window.location.pathname).match(
    /\/Primary_School\/General_Studies\/(P[1-6])\/([^/]+)\//i
  );
  if (!pathMatch) return;
  window.__KYC_GS_INQUIRY_MOUNTED__ = true;

  var GRADE = pathMatch[1].toUpperCase();
  var TOPIC_DIR = pathMatch[2];
  var STORAGE_KEY = "kyc_gifted_gs_v1_" + GRADE + "_" + TOPIC_DIR;

  function detectDomain(dir) {
    var d = dir.toLowerCase();
    if (/electric|circuit|conductor|magnet/.test(d)) return "electricity_magnetism";
    if (/machine|lever|pulley|inclined|friction|force|push_and_pull/.test(d)) return "forces_machines";
    if (/light|shadow|prism|lens|eye_|sound|pitch|ear_anatomy/.test(d)) return "light_sound_waves";
    if (/sink_or_float|sink_float|material|waterproof|states_of_matter|heat_transfer|thermal|chemical/.test(d)) return "matter_heat_chem";
    if (/solar_system|moon_phase|eclipse|space_/.test(d)) return "space_astronomy";
    if (/season|weather|water_cycle|cloud|rock_cycle|volcano|typhoon|disaster|climate|global_warming|greenhouse/.test(d)) return "earth_weather_climate";
    if (/save_water|save_energy|recycl|4r_|pollution|water_treatment|water_filtration|water_use|air_quality|renewable|green_energy|solar_energy|carbon|energy_forms|green_manager/.test(d)) return "energy_sustainability";
    if (/plant|photosynthesis|animal|food_chain|living_nonliving|ecosystem|endangered|evolution/.test(d)) return "plants_ecosystems";
    if (/five_senses|teeth|posture|digestive|body_systems|circulatory|respiratory|skeletal|muscular|reproduction|dna_traits/.test(d)) return "human_body_genetics";
    if (/healthy_plate|food_pyramid|lunchbox|food_label|nutri|food_preserv|exercise|hand_washing|hygiene|eye_care|germ|disease|mosquito|immune|first_aid/.test(d)) return "nutrition_health_disease";
    if (/feeling|emotion|conflict|puberty|adolescence|stress|mental_|drug|safe_body|privacy|gender_equality/.test(d)) return "puberty_mental_wellness";
    if (/password|cyber|netiquette|media_|coding|ai_classifier|info_timeline|tech_evolution|ip_rights/.test(d)) return "digital_ai_media";
    if (/community|transport|tunnel|traffic|mtr|park_rules|museum|hk_|old_hong_kong|then_and_now|traditional_snacks|helping_professions|emergency|post_office/.test(d)) return "hk_community_transport";
    if (/festival|custom|heritage|cultural_manners|history|invention|silk_road|dynasty|modern_china/.test(d)) return "chinese_world_history";
    if (/china_map|china_geo|greater_bay|compass|map_legend|world_continents|world_map|global_landmarks|natural_wonders|time_zone|international_orgs|global_citizen|world_poverty|fair_trade/.test(d)) return "geography_global_citizenship";
    if (/flag_raising|citizen|gov_services|constitution|basic_law|rights|consumer|shopping|shopper|financial|budget/.test(d)) return "civics_law_economics";
    return "school_family_growth";
  }

  var DOMAIN = detectDomain(TOPIC_DIR);

  // 17 rich Bloom's Taxonomy Inquiry Suites (Stage 1 Analysis -> Stage 2 Fair Test / Evidence -> Stage 3 Systems Evaluation)
  var SUITES = {
    electricity_magnetism: {
      nameZh: "電磁學與工程安全探究", nameEn: "Electromagnetism & Circuit Inquiry",
      promptZh: "設計一個「雙向樓梯電燈開關」(2-Way Switch)，讓樓上和樓下兩個開關都能獨立開關同一盞燈，並畫出電路圖！",
      promptEn: "Design a 2-way staircase lighting circuit so either the upstairs or downstairs switch can toggle the same bulb independently!",
      cases: [
        {
          stageZh: "① 概念深究：並聯 vs 串聯", stageEn: "1. Analysis: Series vs Parallel",
          qZh: "把兩個相同燈泡分別接成「串聯」與「並聯」（電源相同）。如果其中一個燈泡燒毀斷路，哪種電路另一盞燈仍會亮？而且哪種電路每個燈泡較光亮？",
          qEn: "Two identical bulbs are wired in Series vs Parallel on the same battery. If one bulb burns out, which circuit keeps the other lit — and which makes each bulb brighter?",
          optsZh: ["並聯另一燈仍亮，且並聯每盞燈較亮（獲完整電源電壓）", "串聯另一燈仍亮，且串聯較亮", "並聯另一燈仍亮，但串聯每盞燈較亮", "兩者燒毀後都會全熄"],
          optsEn: ["Parallel stays lit AND each bulb is brighter (full voltage)", "Series stays lit and is brighter", "Parallel stays lit, but Series bulbs are brighter", "Both go completely dark"],
          ans: 0,
          expZh: "並聯各支路擁有獨立迴路且各自承受完整電池電壓，因此一燈壞掉不影響其他支路，亮度也高於分壓的串聯電路（家居插座全採用並聯！）。",
          expEn: "Parallel branches each receive full battery voltage on independent paths — one open bulb won't stop the other, and brightness stays high (just like home wiring!)."
        },
        {
          stageZh: "② 變因控制：電磁鐵磁力實驗", stageEn: "2. Fair Test: Electromagnet Strength",
          qZh: "學生想驗證「線圈匝數越多，電磁鐵磁力越強」。他做兩組實驗：A 組 30 圈配 1 節電池＋鐵釘；B 組 60 圈配 2 節電池＋鋼釘。這項實驗的致命缺陷是什麼？",
          qEn: "To test if more coil turns make a stronger electromagnet, Setup A uses 30 turns + 1 cell + iron nail, while Setup B uses 60 turns + 2 cells + steel nail. What is the critical flaw?",
          optsZh: ["同時改變了線圈數、電池數與鐵芯材質，違反「單一變因控制法」(Fair Test)", "線圈數應該少於 10 圈才安全", "應該用塑膠棒代替鐵釘做鐵芯", "電磁鐵無法吸引萬字夾"],
          optsEn: ["It changed turns, voltage, AND core material at once — violating Fair Test variable control", "Coils should have fewer than 10 turns", "A plastic rod should replace the iron nail", "Electromagnets cannot lift paperclips"],
          ans: 0,
          expZh: "公平測試每次只能改變一個「自變項」(線圈匝數)，其餘「控制變項」(電池電壓、導線規格、鐵芯材質) 必須保持完全一致，才能確立因果關係！",
          expEn: "A fair test changes only ONE independent variable (turns) while holding voltage, wire, and core constant to prove causation."
        },
        {
          stageZh: "③ 系統評鑑：過載與保險絲工程", stageEn: "3. Evaluation: Overload & Fuse Safety",
          qZh: "為什麼一個萬能插蘇同時插滿電暖爐、風筒和電水壺會極度危險？保險絲 (Fuse) 的物理保護機制是什麼？",
          qEn: "Why is plugging a heater, hairdryer, and kettle into one extension strip hazardous, and how does a fuse protect the home?",
          optsZh: ["並聯電器越多，總電流越大導致電線焦耳發熱起火；保險絲含低熔點金屬絲，過流時率先熔斷切斷電路", "電壓會從 220V 暴升至 660V 炸毀插頭", "電器之間會互相搶奪電子令開關卡死", "保險絲會吸收多餘電力存進電池"],
          optsEn: ["Parallel loads add total current, overheating cables (I²R); a low-melting-point fuse melts first to break the circuit", "Mains voltage triples from 220V to 660V", "Appliances steal electrons and jam the switch", "The fuse stores excess electricity like a battery"],
          ans: 0,
          expZh: "家居並聯電路中，I總 = I₁ + I₂ + I₃，高功率電器並聯會令總電流暴增、發熱量 (I²R) 急升；保險絲故意設計成整條迴路最易熔斷的安全弱點以阻斷火災。",
          expEn: "In parallel mains wiring, currents add (I_total = ΣI). Heat scales with I²R, so a fuse intentionally melts first as a sacrificial safety break."
        }
      ]
    },

    forces_machines: {
      nameZh: "力學、功與簡單機械探究", nameEn: "Mechanics & Simple Machines Inquiry",
      promptZh: "試找出人體內 3 種不同類別的槓桿例子（例如點頭、踮腳尖、手臂舉啞鈴），並分析為何手臂寧願「費力」也要換取「省距離／高速度」！",
      promptEn: "Identify 1st, 2nd, and 3rd class levers in the human body (head nod, tiptoe, bicep curl) and explain why arms trade force for speed!",
      cases: [
        {
          stageZh: "① 概念深究：功的守恆定律", stageEn: "1. Analysis: Conservation of Work",
          qZh: "使用「動滑輪」或「長斜面」把重物抬升至同一高度時，雖然只需一半施力，為什麼物理學家仍說簡單機械「不可能省功」？",
          qEn: "A movable pulley or long ramp halves the force needed to lift a load to the same height. Why do physicists still say simple machines NEVER save work?",
          optsZh: ["省力必定費距離（拉動 2 倍距離），總功 W = F × d 至少等於重力勢能增量（計入摩擦更略增）", "因為地心吸力會自動加大一倍", "因為繩子會把能量變不見", "只要滑輪夠光滑就能無中生有產生能量"],
          optsEn: ["Halving force doubles pulling distance, so Work W = F × d is unchanged (or slightly higher due to friction)", "Gravity automatically doubles to compensate", "Ropes destroy mechanical energy", "Frictionless pulleys create free energy"],
          ans: 0,
          expZh: "黃金力學定律：省力必費距離！理想狀態下 F₁d₁ = F₂d₂，能量守恆決定了任何簡單機械都不能減少所需的總功。",
          expEn: "Golden Rule of Mechanics: force saved is paid in distance (F₁d₁ = F₂d₂). Conservation of energy forbids saving total work."
        },
        {
          stageZh: "② 變因控制：摩擦力科學實驗", stageEn: "2. Fair Test: Friction Investigation",
          qZh: "在水平桌面用彈簧秤勻速拉動木塊，測試「接觸面粗糙度」與滑動摩擦力的關係。為什麼必須保持「勻速直線拉動」？",
          qEn: "When pulling a wooden block across surfaces with a spring scale to measure friction, why must you pull at a STEADY constant velocity?",
          optsZh: ["只有勻速運動時合力為零，彈簧秤拉力才精確等於滑動摩擦力", "勻速拉動會令木塊變輕", "加速拉動會破壞桌面材質", "彈簧秤在加速時指針不會動"],
          optsEn: ["Only at constant velocity is net force zero, so spring-scale tension equals kinetic friction", "Constant speed makes the block lighter", "Acceleration damages the table surface", "Spring scales stop moving during acceleration"],
          ans: 0,
          expZh: "依據牛頓第一定律，勻速直線運動代表合力 F淨 = 0，此時「讀數（拉力）= 摩擦力」；若加速拉動，讀數會大於真實摩擦力！",
          expEn: "By Newton's 1st Law, constant velocity means net force = 0, guaranteeing Pulling Force = Friction."
        },
        {
          stageZh: "③ 系統評鑑：第三類費力槓桿的價值", stageEn: "3. Evaluation: Why Build Force-Losing Levers?",
          qZh: "既然筷子、魚竿和羽毛球拍都屬於「費力槓桿」（動力臂 < 阻力臂），為什麼人類和自然界仍廣泛使用它們？",
          qEn: "Chopsticks, fishing rods, and badminton rackets are all 3rd-class (force-losing) levers. Why are they engineered that way?",
          optsZh: ["以微小手腕移動放大末端位移與擊球速度，實現高精度操控與高速抽擊", "因為古人不懂計算力矩", "因為它們可以同時省力又省距離", "純粹為了外觀較長"],
          optsEn: ["They amplify small wrist motions into high tip speed and precision reach", "Ancient designers didn't understand torque", "They save both force and distance at once", "Purely for longer visual aesthetics"],
          ans: 0,
          expZh: "機械利益 < 1 的槓桿換取的是「速度利益與位移放大」！球拍揮動時手腕微幅發力即可令拍頭產生極高線速度。",
          expEn: "Mechanical Advantage < 1 trades force for Speed & Range Gain — a tiny wrist flick creates blazing racket-head velocity!"
        }
      ]
    },

    light_sound_waves: {
      nameZh: "光學與聲波物理探究", nameEn: "Optics & Acoustics Inquiry",
      promptZh: "設計一個解釋模型：為什麼太空電影中「飛船在真空爆炸發出震耳欲聾巨響」其實違反物理定律，而太陽的「光」卻能穿越 1.5 億公里真空抵達地球？",
      promptEn: "Compare why loud explosions in deep-space movies violate physics, yet sunlight effortlessly crosses 150 million km of vacuum!",
      cases: [
        {
          stageZh: "① 概念深究：光色與物體顏色", stageEn: "1. Analysis: Color & Wavelength Absorption",
          qZh: "在完全黑暗的房間裡，用純「紅光」手電筒照射一件在白光下呈「純藍色」的球衣，肉眼會看到球衣變成什麼顏色？",
          qEn: "In a pitch-black room, you shine a pure RED laser/flashlight onto a shirt that looks pure BLUE in white sunlight. What color will the shirt appear?",
          optsZh: ["黑色（藍色顏料吸收紅光，幾乎沒有光線反射進眼睛）", "紫色（紅光與藍布混合）", "亮紅色（紅光照上去就變紅）", "依然是鮮藍色"],
          optsEn: ["Black (blue pigment absorbs red light, reflecting almost nothing)", "Purple (red light mixes with blue cloth)", "Bright red", "Still bright blue"],
          ans: 0,
          expZh: "不透明物體的顏色取決於它「反射」哪種色光。純藍布只反射藍光並吸收紅綠光；當光源只有紅光時，全部紅光被吸收 → 呈現黑色！",
          expEn: "Opaque surfaces appear the color they REFLECT. Blue pigment absorbs red light; with no blue light to reflect, it looks black!"
        },
        {
          stageZh: "② 實證推理：聲波波形判讀", stageEn: "2. Investigation: Oscilloscope Waveforms",
          qZh: "示波器上顯示兩個聲波：甲波「波峰高度是乙波的 2 倍」，乙波「相同時間內的波數（頻率）是甲波的 2 倍」。這代表什麼聲音差異？",
          qEn: "On an oscilloscope, Wave A has TWICE the amplitude of Wave B, while Wave B has TWICE the frequency of Wave A. How do the sounds differ?",
          optsZh: ["甲聲較響亮（振幅大），乙聲音調較高（高一個八度，頻率高）", "甲聲音調較高，乙聲較響亮", "甲聲傳播速度是乙聲的 2 倍", "兩者聽起來完全一樣"],
          optsEn: ["Wave A is louder (larger amplitude); Wave B is higher-pitched (one octave higher)", "Wave A is higher-pitched; Wave B is louder", "Wave A travels twice as fast as Wave B", "They sound identical"],
          ans: 0,
          expZh: "聲學核心對應：振幅 (Amplitude) 決定響度（分貝），頻率 (Frequency) 決定音調（赫茲，頻率翻倍正好高八度），而在同一介質中兩者聲速相同！",
          expEn: "Amplitude controls loudness, frequency controls pitch (2× frequency = +1 octave), and speed depends on the medium, not pitch!"
        },
        {
          stageZh: "③ 系統評鑑：近視成因與凹透鏡矯正", stageEn: "3. Evaluation: Myopia & Corrective Optics",
          qZh: "長期近距離看螢幕容易形成軸性近視（眼球前後徑過長），令遠處景物的像聚焦在視網膜「前方」。為何必須配戴「凹透鏡」而非凸透鏡？",
          qEn: "In myopia, an elongated eyeball focuses distant light IN FRONT of the retina. Why is a concave (diverging) lens prescribed?",
          optsZh: ["凹透鏡先將平行光線輕微發散，使晶狀體折射後的焦點向後移，精準落回視網膜上", "凹透鏡能放大字體並縮短眼球長度", "凹透鏡能阻擋所有進入眼睛的光線", "凸透鏡和凹透鏡效果相同，只是凹透鏡較輕"],
          optsEn: ["A concave lens slightly diverges incoming rays so the eye's lens focuses them farther back onto the retina", "It magnifies text and physically shrinks the eyeball", "It blocks light from entering the pupil", "Concave and convex work identically"],
          ans: 0,
          expZh: "近視是折光力相對過強／眼軸過長；凹透鏡具發散作用，剛好抵消多餘會聚力，將焦點後移至視網膜黃斑部清晰成像！",
          expEn: "Diverging incoming rays offsets excessive convergence, shifting the focal plane backward onto the retina."
        }
      ]
    },

    matter_heat_chem: {
      nameZh: "物質密度、熱傳遞與化學探究", nameEn: "Matter, Density & Thermodynamics Inquiry",
      promptZh: "設計一個雙層保溫瓶 (Thermos) 剖析圖，逐一標註它如何同時阻斷「傳導、對流、輻射」三種熱傳遞途徑！",
      promptEn: "Sketch and annotate a vacuum flask (Thermos) showing how each structural layer blocks Conduction, Convection, AND Radiation!",
      cases: [
        {
          stageZh: "① 概念深究：鋼鐵巨輪為何能浮？", stageEn: "1. Analysis: Density & Buoyancy Paradox",
          qZh: "實心鋼塊密度高達 7.8 g/cm³ 會迅速沉入水底，但幾萬噸重的鋼鐵郵輪卻能浮在海面，背後最精準的物理原因是什麼？",
          qEn: "Solid steel (7.8 g/cm³) sinks immediately, yet a 50,000-ton steel cruise ship floats effortlessly. What is the exact physical reason?",
          optsZh: ["船體內部中空包覆大量空氣，令整艘船的「平均密度」小於海水，排開等重海水即可獲得足夠浮力", "海水對巨大物體沒有地心吸力", "鋼鐵塗上油漆後本身密度會變成小於 1", "船底引擎不斷向上噴氣撐起船身"],
          optsEn: ["The hollow hull encloses air so the ship's AVERAGE density is less than seawater, displacing water equal to its weight", "Gravity ignores very large objects on water", "Marine paint reduces steel's density below 1", "Bottom engines blow air upward constantly"],
          ans: 0,
          expZh: "阿基米德原理：浮力等於排開液體的重量！把鋼鐵塑造成中空船殼可大幅增加體積、降低整體平均密度至小於 1.025 g/cm³。",
          expEn: "Archimedes' Principle: shaping steel into a hollow hull lowers its average density below seawater's 1.025 g/cm³."
        },
        {
          stageZh: "② 實證推理：摸金屬與木頭的錯覺", stageEn: "2. Investigation: Thermal Conductivity Illusion",
          qZh: "在室溫 22°C 的冷氣房內放了一晚的鐵尺與木尺，溫度計量出兩者都是 22°C，為何用手觸摸時鐵尺感覺「冰冷得多」？",
          qEn: "An iron ruler and a wooden ruler sit overnight in a 22°C room. Both read 22°C on a thermometer, yet iron feels much colder. Why?",
          optsZh: ["金屬導熱率遠高於木材，能以更快速度把 37°C 手掌的熱量傳走，令皮膚溫度驟降", "金屬本身會自動製冷降溫", "木材內部儲存了太陽能", "鐵尺實際上比 22°C 低 10 度"],
          optsEn: ["Iron has much higher thermal conductivity, drawing heat out of your 37°C hand rapidly", "Metal naturally cools below room temperature", "Wood generates its own internal heat", "The thermometer misread the iron ruler"],
          ans: 0,
          expZh: "人體皮膚感受的不是物體的絕對溫度，而是「熱量流失的速率」！導熱良導體（金屬）快速抽走手掌熱能，大腦便解讀為更冷。",
          expEn: "Skin senses heat-loss RATE, not temperature! High thermal conductivity drains heat from your fingers faster."
        },
        {
          stageZh: "③ 系統評鑑：相變潛熱與蒸發製冷", stageEn: "3. Evaluation: Phase Change & Latent Heat",
          qZh: "把一壺水加熱至 100°C 沸騰後繼續開大火加熱，水溫為何一直停留在 100°C 不再上升？熱能去了哪裡？",
          qEn: "Once a pot of water hits 100°C and boils, turning the flame higher does NOT raise the water temperature past 100°C. Where does the energy go?",
          optsZh: ["熱能轉化為「汽化潛熱」，用來克服水分子間引力把液態水轉變為氣態水蒸氣", "溫度計在 100°C 壞掉了", "大火的熱量全部被鍋子反射回空氣", "水分子在 100°C 停止吸收能量"],
          optsEn: ["Heat becomes Latent Heat of Vaporization, breaking intermolecular attractions to turn liquid into steam", "Thermometers stop working above 100°C", "Extra flame heat reflects off the pot", "Water molecules stop absorbing energy at 100°C"],
          ans: 0,
          expZh: "相變期間吸收的能量用於改變分子勢能（打斷氫鍵汽化）而非增加平均動能（溫度），這也是 100°C 水蒸氣燙傷比 100°C 沸水更嚴重的原因！",
          expEn: "During boiling, energy breaks intermolecular bonds (latent heat) rather than raising kinetic temperature — which also makes 100°C steam burn worse than 100°C water!"
        }
      ]
    },

    space_astronomy: {
      nameZh: "天文軌道與太空科學探究", nameEn: "Astronomy & Space Science Inquiry",
      promptZh: "查一查香港未來下一次可見日食或月食的日期，並繪製太陽、地球、月球三者相對位置及本影 (Umbra) / 半影 (Penumbra) 幾何圖！",
      promptEn: "Diagram the Sun-Earth-Moon alignment with Umbra and Penumbra cones for both Solar and Lunar eclipses, and explain why eclipses don't happen every month!",
      cases: [
        {
          stageZh: "① 概念深究：為何不是每月都有日食？", stageEn: "1. Analysis: Orbital Inclination",
          qZh: "月球每 29.5 天便繞地球一圈經歷一次新月與滿月，為什麼我們不是每個月都看到日食和月食？",
          qEn: "The Moon reaches New Moon and Full Moon every 29.5 days. Why don't we get a solar and lunar eclipse every single month?",
          optsZh: ["月球公轉軌道平面（白道）與地球公轉平面（黃道）有約 5° 傾角，大多數新月/滿月時月球影子會從地球上方或下方掠過", "月球每個月軌道半徑相差 10 倍", "太陽有時會暫時熄滅光芒", "雲層每個月都剛好遮住日食"],
          optsEn: ["The Moon's orbit is tilted ~5° relative to Earth's ecliptic plane, so its shadow usually misses above or below", "The Moon's distance changes by 10× monthly", "The Sun dims during most New Moons", "Clouds hide eclipses most months"],
          ans: 0,
          expZh: "正因這 5.1° 軌道傾角，只有當新月或滿月剛好落在黃道與白道的「交點」(Nodes) 附近時，日、地、月才會真正連成一線發生食象！",
          expEn: "Because of the 5.1° tilt, eclipses occur only when New/Full Moon aligns near the two orbital nodes."
        },
        {
          stageZh: "② 實證推理：太空失重與質量 vs 重量", stageEn: "2. Investigation: Mass vs Weight & Microgravity",
          qZh: "一名質量 60 kg 的太空人到達月球（重力約為地球的 1/6），或在國際太空站繞地軌道飄浮。以下哪項描述物理上完全正確？",
          qEn: "A 60 kg astronaut visits the Moon (1/6 g) or floats aboard the ISS in low Earth orbit. Which physics statement is strictly accurate?",
          optsZh: ["太空人在月球上質量仍是 60 kg，但重量減為地球的 1/6；在太空站飄浮並非沒有地球引力，而是與太空站一起持續「自由落體」繞地公轉", "太空人在太空站質量變成 0 kg，且完全脫離地球萬有引力", "月球上沒有引力，所以太空人一跳就會飛去太陽", "質量與重量是同一回事，都會隨地點變輕"],
          optsEn: ["Mass stays 60 kg everywhere while Moon weight drops to 1/6; ISS astronauts float because they are in continuous free-fall orbit, NOT zero gravity", "Mass becomes 0 kg on the ISS with zero Earth gravity", "The Moon has zero gravity", "Mass and weight are identical quantities"],
          ans: 0,
          expZh: "ISS 軌道高度（約 400 km）的地球重力仍有地表約 89%！太空人失重是因為太空站高速橫向飛行，持續向地球自由落體卻不斷「錯過」弧形地面。",
          expEn: "At 400 km altitude, Earth's gravity is still ~89% of surface strength! Orbiting is continuous free-fall around Earth's curve."
        },
        {
          stageZh: "③ 系統評鑑：太空垃圾凱斯勒效應", stageEn: "3. Evaluation: Kessler Syndrome Risk",
          qZh: "低地球軌道一顆僅 1 厘米大的金屬螺絲碎片，為何能徹底擊毀價值數十億的衛星甚至威脅太空人安全？",
          qEn: "Why can a tiny 1 cm aluminum bolt in low Earth orbit destroy a billion-dollar satellite?",
          optsZh: ["軌道相對速度可達每秒 7–10 公里（子彈的 10 倍以上），動能 ½mv² 極其驚人，且撞擊會產生更多碎片引發連鎖反應（凱斯勒效應）", "太空碎片帶有劇毒化學物質", "金屬在太空會膨脹成 100 倍大", "碎片會吸走衛星太陽能板的電力"],
          optsEn: ["Orbital speeds reach 7–10 km/s (>10× rifle bullet), giving huge kinetic energy ½mv² and triggering cascading collisions (Kessler Syndrome)", "Debris carries toxic chemicals", "Metal expands 100× in vacuum", "Bolts drain satellite solar batteries"],
          ans: 0,
          expZh: "動能與速度「平方」成正比 (½mv²)。7.8 km/s 下的 1 cm 碎片撞擊威力堪比手榴彈，若引發凱斯勒連鎖效應更可能封鎖人類太空航道！",
          expEn: "Kinetic energy scales with v²! At 7.8 km/s, a 1 cm fragment hits like a grenade and risks cascading debris clouds."
        }
      ]
    },

    earth_weather_climate: {
      nameZh: "地球系統、氣象與氣候科學探究", nameEn: "Earth Systems & Climate Inquiry",
      promptZh: "比較「天氣 (Weather)」與「氣候 (Climate)」的本質差異，並用反照率正反饋 (Ice-Albedo Feedback) 解釋為何北極暖化速度比全球平均快 2–4 倍！",
      promptEn: "Distinguish Weather vs Climate and explain the Ice-Albedo Feedback loop behind Arctic amplification!",
      cases: [
        {
          stageZh: "① 概念深究：四季成因迷思破解", stageEn: "1. Analysis: True Cause of Seasons",
          qZh: "許多人誤以為「夏天較熱是因為地球夏天離太陽較近」。事實上北半球「冬天」地球反而最接近太陽（近日點）！四季交替的真正主因是什麼？",
          qEn: "Earth is actually CLOSEST to the Sun during Northern Hemisphere winter! What truly causes the four seasons?",
          optsZh: ["地球自轉軸傾斜 23.5° 且指向不變，令公轉時南北半球交替獲得更垂直的陽光直射與更長日照時間", "太陽冬天燃燒較慢", "月球在冬天擋住了一半陽光", "地球自轉速度冬天變慢"],
          optsEn: ["Earth's 23.5° axial tilt causes each hemisphere to alternate between steeper direct sunlight + longer days vs oblique rays", "The Sun burns dimmer in winter", "The Moon blocks half of winter sunlight", "Earth spins slower in winter"],
          ans: 0,
          expZh: "陽光入射角越接近垂直，單位面積接收的太陽輻射能量越集中，加上夏至日照時間更長，這才是四季冷暖的真正物理原因！",
          expEn: "Steeper solar angle concentrates energy per m² and extends daylight hours — that axial tilt drives all seasons!"
        },
        {
          stageZh: "② 實證推理：北極冰融反照率正反饋", stageEn: "2. Investigation: Ice-Albedo Feedback",
          qZh: "為什麼北極白色海冰融化露出深藍色海水後，會反過來「加速」全球暖化？",
          qEn: "Why does melting bright white Arctic sea ice into dark ocean water ACCELERATE global warming?",
          optsZh: ["白色冰雪反射大部分陽光（高反照率），深色海水則吸收大量太陽熱能（低反照率），形成越暖越融、越融越暖的正反饋循環", "融化的淡水比海水溫度高 50°C", "海冰底下藏著大量火山", "冰雪融化會令地球離太陽更近"],
          optsEn: ["White ice reflects sunlight (high albedo), while dark ocean absorbs heat (low albedo), creating a self-reinforcing warming loop", "Meltwater is 50°C hotter than seawater", "Volcanoes hide under sea ice", "Melting pulls Earth closer to the Sun"],
          ans: 0,
          expZh: "冰雪反照率高達 80–90%，深海僅約 6–10%。冰面縮減 → 吸熱暴增 → 進一步升溫融冰，這就是氣候系統中的「正反饋放大效應」。",
          expEn: "Ice reflects ~85% of solar energy vs ~10% for dark water. Less ice means more absorbed heat → faster melting (positive feedback)!"
        },
        {
          stageZh: "③ 系統評鑑：颱風結構與海面能量", stageEn: "3. Evaluation: Typhoon Energetics",
          qZh: "為什麼熱帶氣旋（颱風）在溫暖的太平洋海面會不斷增強，但一旦登陸香港或華南內陸後，數小時內便迅速減弱？",
          qEn: "Why do typhoons intensify over warm oceans (>26.5°C) yet weaken rapidly after making landfall?",
          optsZh: ["颱風失去溫暖海水蒸發提供的「水汽潛熱能量」補給，加上陸地地形摩擦力遠大於海面，迅速耗散風力", "陸地上的高樓大廈完全擋住了風", "內陸沒有氧氣讓風吹動", "陸地重力比海面大一倍"],
          optsEn: ["Land cuts off warm ocean moisture (latent heat fuel) AND rough terrain friction rapidly dissipates wind energy", "Skyscrapers physically wall off the storm", "Inland air lacks oxygen", "Gravity is stronger over land"],
          ans: 0,
          expZh: "颱風本質上是巨大的「熱機」，以暖海蒸發的水汽凝結放熱為燃料；登陸後既斷油（缺水汽）又踩剎車（高摩擦），必然瓦解。",
          expEn: "A typhoon is a heat engine fueled by condensing warm-ocean vapor; landfall both cuts its fuel supply and applies surface friction."
        }
      ]
    },

    energy_sustainability: {
      nameZh: "能源轉型、水資源與可持續發展探究", nameEn: "Energy & Sustainability Systems Inquiry",
      promptZh: "為香港設計一份「2050 淨零碳發電組合方案」，平衡太陽能/離岸風電的間歇性、儲能電池成本與土地限制！",
      promptEn: "Design a 2050 Net-Zero electricity mix for Hong Kong balancing renewable intermittency, storage cost, and land limits!",
      cases: [
        {
          stageZh: "① 概念深究：減廢 4R 優先次序", stageEn: "1. Analysis: Waste Hierarchy",
          qZh: "環保 4R 原則（Reduce 減量、Reuse 重用、Recycle 回收、Replace 替代）中，為何環境科學家始終強調「Reduce (源頭減廢)」比「Recycle (回收)」更優先？",
          qEn: "Why do environmental scientists always rank REDUCE above RECYCLE in the 4R hierarchy?",
          optsZh: ["回收仍需消耗收集、運輸、清洗與再造的大量能源且物料會降級；源頭減量直接避免開採與碳排放", "回收塑膠根本無法製成任何新產品", "減量比回收較容易宣傳", "回收只適用於玻璃"],
          optsEn: ["Recycling still costs transport, sorting, and reprocessing energy (often downcycling), whereas reducing prevents resource extraction altogether", "Recycled plastics can never make products", "Reduce is simply an easier slogan", "Only glass can be recycled"],
          ans: 0,
          expZh: "全生命週期評估 (LCA) 顯示：每省下一件不必要的一次性包裝，就能 100% 省去原料開採、製造與回收能耗，效益遠高於末端回收。",
          expEn: "Life-Cycle Assessment (LCA) proves preventing production avoids 100% of extraction, manufacturing, and recycling energy costs."
        },
        {
          stageZh: "② 實證推理：可再生能源間歇性挑戰", stageEn: "2. Investigation: Grid Intermittency",
          qZh: "某城市計劃把發電比例改為 100% 太陽能板，但電力工程師提醒「即使白天發電量超過全天需求，晚上依然可能停電」。最關鍵的工程配套是什麼？",
          qEn: "A city plans 100% solar generation, but engineers warn blackouts could still occur at night even if midday output exceeds daily demand. What crucial system is needed?",
          optsZh: ["大規模儲能系統（如抽水蓄能電站、電網級電池）與多元互補能源（風電／智能電網調度）", "只要把太陽能板擦得更乾淨就能在夜晚發電", "在夜晚用街燈照向太陽能板發電", "叫市民晚上全部不要用電"],
          optsEn: ["Grid-scale energy storage (pumped hydro, batteries) plus diversified sources and smart grid load balancing", "Cleaning panels makes them generate at night", "Shine streetlights onto solar panels", "Ban all nighttime electricity use"],
          ans: 0,
          expZh: "電網發電量與用電量必須「每秒即時平衡」！太陽能具日夜與天氣波動性，必須配搭儲能系統（如抽水蓄能）及多源互補才能穩定供電。",
          expEn: "Electric grids must balance supply and demand second-by-second; storage (pumped hydro/batteries) + diversified grids solve intermittency."
        },
        {
          stageZh: "③ 系統評鑑：過濾 vs 蒸餾／殺菌", stageEn: "3. Evaluation: Water Purification Stages",
          qZh: "野外求生時，你用紗布、細沙、礫石和活性炭製成簡易濾水器，把泥濘溪水過濾至清澈透明。此時這杯水「可以直接生飲」嗎？",
          qEn: "A DIY sand-gravel-charcoal filter turns muddy stream water crystal clear. Is it now safe to drink directly?",
          optsZh: ["不可以！過濾只能去除不溶性雜質與部分異味，微小的細菌、病毒與寄生蟲仍可穿透，必須煮沸或消毒殺菌", "可以，只要肉眼看不到泥沙就完全安全", "只要多放一層棉花就能殺死所有病毒", "不可以，因為過濾會把水變成鹽水"],
          optsEn: ["NO! Filtration removes suspended solids and odors, but microscopic bacteria and viruses pass through — boiling or disinfection is essential", "Yes, crystal-clear water is always sterile", "Adding one cotton layer kills all viruses", "No, because sand turns water salty"],
          ans: 0,
          expZh: "香港濾水廠同樣包含「沉澱 → 過濾 → 加氯／臭氧消毒」多重工序。澄清不等於無菌，必須透過高溫煮沸或化學消毒滅活病原體！",
          expEn: "Clear ≠ sterile! Water treatment combines sedimentation + filtration + disinfection (chlorination/boiling) to eliminate microbes."
        }
      ]
    },

    plants_ecosystems: {
      nameZh: "植物生理、生態網絡與演化探究", nameEn: "Botany, Ecosystems & Evolution Inquiry",
      promptZh: "繪製一個香港米埔濕地食物網（紅樹林→招潮蟹→黑臉琵鷺），模擬若其中一種關鍵物種消失，整個營養級聯 (Trophic Cascade) 會怎樣變化！",
      promptEn: "Map a Mai Po Wetland food web and predict the Trophic Cascade if a keystone predator disappears!",
      cases: [
        {
          stageZh: "① 概念深究：植物晚上會光合作用嗎？", stageEn: "1. Analysis: Photosynthesis vs Respiration",
          qZh: "關於綠色植物的「光合作用」與「呼吸作用」，以下哪個科學陳述完全正確？",
          qEn: "Which scientific statement about Photosynthesis and Cellular Respiration in green plants is 100% accurate?",
          optsZh: ["植物只在有光時進行光合作用，但「日夜 24 小時」都在進行呼吸作用消耗氧氣並釋放二氧化碳", "植物白天只做光合作用，晚上才開始呼吸作用", "植物只需要二氧化碳，完全不需要氧氣", "植物是靠泥土吸收澱粉長大的"],
          optsEn: ["Plants photosynthesize only in light, but perform cellular respiration 24/7 (day AND night)", "Plants only respire at night", "Plants never need oxygen", "Plants absorb starch directly from soil"],
          ans: 0,
          expZh: "所有活細胞無時無刻都需要呼吸作用釋放 ATP 能量！白天植物光合作用產氧量遠大於呼吸耗氧量，才表現為淨釋放氧氣。",
          expEn: "Every living plant cell respires 24/7 for energy. In daylight, photosynthetic O₂ output far exceeds respiration, yielding net O₂ release."
        },
        {
          stageZh: "② 實證推理：生物放大效應 (Biomagnification)", stageEn: "2. Investigation: Food Chain Biomagnification",
          qZh: "如果海域受到微量不可分解的重金屬（如汞）污染，食物鏈為「浮游藻類 → 小蝦 → 吞拿魚 → 鯊魚」。哪種生物體內的重金屬濃度最高？",
          qEn: "Non-degradable mercury enters an ocean food chain: Plankton → Shrimp → Tuna → Shark. Which organism accumulates the HIGHEST toxin concentration?",
          optsZh: ["頂級捕食者「鯊魚」（每一營養級大量攝食下層生物，毒素無法排出而逐級濃縮）", "最底層的「浮游藻類」（最先接觸海水）", "四種生物體內濃度完全相同", "只有小蝦會中毒，大魚能自動分解重金屬"],
          optsEn: ["Top predator Shark — toxins cannot be broken down and concentrate exponentially up each trophic level", "Plankton, since they touch water first", "All four have identical concentrations", "Large fish neutralize heavy metals"],
          ans: 0,
          expZh: "能量沿食物鏈向上傳遞只保留約 10%，但不可降解毒素幾乎 100% 留存並疊加，造成「生物放大效應」(Biomagnification)！",
          expEn: "Only ~10% of energy moves up each trophic level, while persistent toxins accumulate nearly 100%, concentrating sharply at the top!"
        },
        {
          stageZh: "③ 系統評鑑：自然選擇 vs 刻意變異", stageEn: "3. Evaluation: Natural Selection Mechanism",
          qZh: "長頸鹿為何演化出長頸？根據達爾文「自然選擇」(Natural Selection) 理論，哪種解釋在生物學上最嚴謹？",
          qEn: "According to Darwin's Natural Selection, which explanation for how giraffes evolved long necks is scientifically accurate?",
          optsZh: ["族群內原本就存在頸長隨機遺傳變異；食物短缺時頸較長個體較易存活並繁衍，令長頸基因在後代比例逐代提高", "長頸鹿因為天天努力伸長脖子吃高樹葉，脖子被拉長後遺傳給下一代", "長頸鹿為了適應森林主動決定改變自己的 DNA", "所有長頸鹿在同一天突然變長頸"],
          optsEn: ["Random genetic variation already existed; longer-necked individuals survived and reproduced more during scarcity, shifting population traits over generations", "Stretching their necks daily lengthened them and passed stretched necks to offspring", "Giraffes consciously edited their own DNA", "All giraffes mutated simultaneously"],
          ans: 0,
          expZh: "這是破解「拉馬克用進廢退論」的經典生物題！演化並非個體刻意努力改變，而是「隨機變異 + 環境篩選 + 遺傳累積」的長期結果。",
          expEn: "Evolution acts on pre-existing heritable variation through differential survival and reproduction — not acquired stretching (Lamarckism)!"
        }
      ]
    },

    human_body_genetics: {
      nameZh: "人體生理系統與遺傳科學探究", nameEn: "Human Physiology & Genetics Inquiry",
      promptZh: "追蹤一個紅血球從「左心室」出發，流經全身組織、右心房、右心室、肺部微血管再回到「左心房」的雙循環路線，標出哪一段含氧血變缺氧血！",
      promptEn: "Trace one red blood cell through the full double-circulation loop (Left Ventricle → Body → Right Heart → Lungs → Left Atrium) marking gas exchange!",
      cases: [
        {
          stageZh: "① 概念深究：肺動脈的含氧迷思", stageEn: "1. Analysis: Artery vs Vein Definition",
          qZh: "許多同學以為「所有動脈都運送鮮紅的含氧血」。其實有一條著名血管例外！正確定義動脈與靜脈的標準是什麼？",
          qEn: "Many students think all arteries carry oxygen-rich blood, but there's a famous exception! How are arteries and veins strictly defined?",
          optsZh: ["動脈是「將血液送離心臟」的血管（故肺動脈運送缺氧血去肺部）；靜脈是「將血液送回心臟」的血管（故肺靜脈運送含氧血）", "動脈全部在左半身，靜脈全部在右半身", "動脈只運輸紅血球，靜脈只運輸白血球", "只要血壓低就是動脈"],
          optsEn: ["Arteries carry blood AWAY from the heart (so the pulmonary artery carries deoxygenated blood); veins return blood TO the heart", "Arteries are on the left side, veins on the right", "Arteries carry only red cells, veins carry white cells", "Low-pressure vessels are arteries"],
          ans: 0,
          expZh: "記住英文口訣 Artery = Away！體循環動脈含氧高，但肺循環剛好相反：肺動脈帶缺氧血去肺泡換氣，肺靜脈帶新鮮含氧血回左心房。",
          expEn: "Artery = Away from the heart! The pulmonary artery carries deoxygenated blood to the lungs; the pulmonary vein returns oxygenated blood."
        },
        {
          stageZh: "② 實證推理：小腸絨毛的表面積幾何", stageEn: "2. Investigation: Surface Area Optimization",
          qZh: "人類小腸內壁佈滿數百萬個微小指狀突起（小腸絨毛 Villi）。這種微結構設計運用了哪條生物工程原理？",
          qEn: "The small intestine is lined with millions of microscopic finger-like Villi. What bio-engineering principle does this maximize?",
          optsZh: ["在有限腹腔體積內把吸收「表面積」放大數百倍，同時壁極薄且密佈微血管以加速養分擴散", "讓食物移動速度加快十倍迅速排出", "用來把食物嚼碎成粉末", "儲存多餘水分防止脫水"],
          optsEn: ["Massively multiplies surface-area-to-volume ratio with one-cell-thick walls and rich capillaries for rapid nutrient absorption", "Speeds food out of the body 10× faster", "Physically chews food into powder", "Stores reserve water like a canteen"],
          ans: 0,
          expZh: "高表面積體積比 (SA:V) 是生物學大一統設計原則：小腸絨毛、肺泡、樹葉氣孔與植物根毛全靠此原理極大化物質交換效率！",
          expEn: "Maximizing Surface-Area-to-Volume ratio (SA:V) is a universal biological principle shared by villi, alveoli, and plant root hairs!"
        },
        {
          stageZh: "③ 系統評鑑：顯性與隱性遺傳推理", stageEn: "3. Evaluation: Mendelian Inheritance",
          qZh: "假設「雙眼皮 (E)」是顯性基因，「單眼皮 (e)」是隱性基因。若父母兩人都是雙眼皮，卻生出一個單眼皮孩子，這對父母的基因型必然是？",
          qEn: "Suppose double eyelids (E) are dominant over single eyelids (e). Two double-eyelid parents have a single-eyelid child. What MUST both parents' genotypes be?",
          optsZh: ["父母雙方都是雜合子 (Ee × Ee)，各有 25% 機率傳下兩個隱性基因 ee", "父母雙方一定是純顯性 (EE × EE)", "必定是一方 EE 另一方 ee", "單眼皮不可能出現在雙眼皮家庭"],
          optsEn: ["Both parents must be heterozygous carriers (Ee × Ee), giving a 25% chance of ee", "Both must be homozygous EE", "One is EE and the other is ee", "It is genetically impossible"],
          ans: 0,
          expZh: "棋盤方格法 (Punnett Square)：Ee × Ee 可產生 EE (25%)、Ee (50%)、ee (25%)。孩子為 ee 證明父母各攜帶一個隱藏的隱性 e 基因！",
          expEn: "Punnett Square: Ee × Ee produces 25% EE, 50% Ee, 25% ee — proving both parents carry a hidden recessive 'e' allele!"
        }
      ]
    },

    nutrition_health_disease: {
      nameZh: "營養化學、免疫學與公共衛生探究", nameEn: "Nutrition, Immunology & Public Health Inquiry",
      promptZh: "拿家中兩款包裝飲品或零食的營養標籤，比較「每 100g 糖分與鈉含量」並換算「每份 (Per Serving)」隱藏陷阱，撰寫一份資優健康評測報告！",
      promptEn: "Audit two packaged snacks' Nutrition Labels comparing 'Per 100g' vs 'Per Serving' sugar & sodium traps!",
      cases: [
        {
          stageZh: "① 概念深究：疫苗如何訓練免疫系統？", stageEn: "1. Analysis: Vaccine & Memory Cells",
          qZh: "疫苗本身並不是直接殺死病毒的特效藥，它保護人體免受重病的核心免疫學機制是什麼？",
          qEn: "Vaccines aren't direct virus-killing drugs. What is the exact immunological mechanism by which vaccines protect you?",
          optsZh: ["利用無害抗原模擬入侵，刺激免疫系統產生「記憶淋巴細胞」，日後真正病原體入侵時能極速大量製造針對性抗體", "疫苗會永遠停留在血液裡直接吃掉所有細菌", "疫苗把人體體溫永久提高至 40°C 殺菌", "疫苗能把抗生素封存於皮膚表面"],
          optsEn: ["They safely present harmless antigens to train Memory Lymphocytes, enabling rapid, massive antibody response upon real infection", "Vaccine liquid stays forever eating germs", "They raise body temperature permanently to 40°C", "They coat the skin in antibiotics"],
          ans: 0,
          expZh: "初次免疫反應需約 7–14 天才達高峰，而受過疫苗訓練的「二次免疫反應」能在極短時間內產生數十倍抗體，在病原體釀成重病前將其清除！",
          expEn: "Memory cells transform a slow primary response into a lightning-fast secondary immune response before pathogens can multiply."
        },
        {
          stageZh: "② 實證推理：抗生素與細菌抗藥性", stageEn: "2. Investigation: Antibiotic Resistance",
          qZh: "為什麼醫生嚴厲警告：① 感冒（病毒引起）不要吃抗生素；② 細菌感染服藥時即使第 3 天症狀好轉，仍須完成整個療程？",
          qEn: "Why do doctors warn: (1) never take antibiotics for viral colds, and (2) always finish the full bacterial antibiotic course even if you feel fine by Day 3?",
          optsZh: ["抗生素只對細菌有效而對病毒無效；半途停藥會留下耐藥性最強的細菌繼續繁殖，演化出「超級細菌」", "剩下的藥留到明天會過期爆炸", "抗生素吃一半會令病毒變成細菌", "只是為了多收藥費"],
          optsEn: ["Antibiotics only target bacteria (not viruses); stopping early leaves the toughest resistant bacteria alive to multiply into 'superbugs'", "Leftover pills spoil overnight", "Half-doses turn viruses into bacteria", "It is only a hospital billing rule"],
          ans: 0,
          expZh: "不當使用抗生素正是達爾文自然選擇的加速版——只殺死弱菌而放生抗藥菌，令原本可治癒的感染變成無藥可醫的超級細菌危機！",
          expEn: "Stopping early applies artificial selection favoring resistant survivors — driving the global antimicrobial resistance crisis."
        },
        {
          stageZh: "③ 系統評鑑：營養標籤的「每份」陷阱", stageEn: "3. Evaluation: Nutrition Label Trap",
          qZh: "一瓶 500 mL 的包裝茶飲標示「每份 (250 mL) 含糖 16 克」，而且「本包裝含 2 份」。世衛建議兒童每日游離糖攝取上限約 25 克。喝完整瓶會發生什麼？",
          qEn: "A 500 mL bottled tea lists '16 g sugar per serving (250 mL); 2 servings per bottle.' WHO advises <25 g free sugar/day for kids. Drinking the whole bottle gives:",
          optsZh: ["攝取 32 克糖（已超過全日上限 128%！），購買時必須留意總份數並統一用「每 100 mL」比較", "只攝取 16 克糖，非常安全", "茶類飲品的糖分不計入游離糖", "500 mL 水會自動稀釋糖的卡路里"],
          optsEn: ["32 g sugar (128% of the entire daily limit!) — always check servings per container and compare per 100 mL", "Only 16 g sugar, completely fine", "Sugar in tea doesn't count as free sugar", "Extra water cancels out sugar calories"],
          ans: 0,
          expZh: "食品商常把單瓶拆成「2 份」令數字看似偏低！資優消費者必看兩大指標：「包裝總份數」與「每 100g/100mL 統一基準」。",
          expEn: "Manufacturers often split one bottle into 2 servings to make numbers look small. Always multiply by servings or compare per 100 mL!"
        }
      ]
    },

    puberty_mental_wellness: {
      nameZh: "心理韌性、青春期科學與健康決策", nameEn: "Psychology, Adolescence & Wellbeing Inquiry",
      promptZh: "設計一套屬於自己的「3 分鐘考前減壓協議」，結合生理調節（呼吸／運動）、認知重構與時間拆解三個科學層面！",
      promptEn: "Design your own science-backed '3-Minute Pre-Exam Reset Protocol' combining physiology, cognitive reframing, and planning!",
      cases: [
        {
          stageZh: "① 概念深究：前額葉與杏仁核拉鋸", stageEn: "1. Analysis: Brain Neuroscience of Stress",
          qZh: "青春期與面對高壓衝突時，為什麼人有時會衝動說出後悔的話，事後冷靜卻能理性分析？大腦神經科學的解釋是？",
          qEn: "During intense stress or conflict, why might someone react impulsively and regret it minutes later once calm?",
          optsZh: ["情緒警報中心「杏仁核」反應比理性決策中心「前額葉皮質」更快（杏仁核劫持）；刻意停頓 10 秒深呼吸可讓前額葉重新介入", "生氣時大腦會停止耗氧", "前額葉只在睡覺時運作", "衝動完全由胃部荷爾蒙控制"],
          optsEn: ["The emotional Amygdala fires faster than the rational Prefrontal Cortex ('Amygdala Hijack'); pausing to breathe lets the prefrontal cortex regain control", "The brain stops using oxygen when angry", "The prefrontal cortex only runs during sleep", "Impulses come from stomach hormones"],
          ans: 0,
          expZh: "神經科學證實青春期前額葉仍在高速重塑發育，遇衝突時用「暫停 10 秒 + 緩慢呼氣」能直接降溫交感神經，避免情緒劫持！",
          expEn: "Pausing and exhaling slowly dampens the amygdala alarm so your rational prefrontal cortex can guide your response."
        },
        {
          stageZh: "② 實證推理：多巴胺陷阱與成癮機制", stageEn: "2. Investigation: Addiction & Dopamine Tolerance",
          qZh: "不論是毒品還是極度成癮的不良習慣，為何使用者往往出現「耐受性」(Tolerance)——需要越來越大劑量才能獲得原本的快感？",
          qEn: "Why do addictive substances create 'Tolerance' — requiring larger and larger doses just to feel normal?",
          optsZh: ["人為過度刺激大腦獎賞迴路，導致神經受體自動下調變遲鈍，令自然快樂門檻不斷拉高並產生嚴重戒斷反應", "因為身體忘記了上一次的感覺", "因為血液體積每天都在變多", "只要意志力夠強就永遠不會產生生理耐受"],
          optsEn: ["Artificial dopamine spikes cause brain receptors to downregulate, raising the threshold for pleasure and causing painful withdrawal", "The body forgets prior sensations", "Blood volume doubles weekly", "Willpower alone prevents receptor downregulation"],
          ans: 0,
          expZh: "成癮是大腦獎賞神經迴路的實質生理改寫，因此對毒品必須堅持「零首次嘗試」的科學底線！",
          expEn: "Addiction physically rewires neural reward receptors — which is why prevention ('never even once') is scientifically critical."
        },
        {
          stageZh: "③ 系統評鑑：成長思維與非暴力溝通", stageEn: "3. Evaluation: Growth Mindset & I-Statements",
          qZh: "朋友忘記履行約定令你很失望，哪種溝通句式最符合「非暴力溝通（我訊息 I-Statement）」，既誠實表達底線又避免激化對立？",
          qEn: "A friend forgot an important promise. Which phrasing uses an effective 'I-Statement' to set boundaries without triggering defensiveness?",
          optsZh: ["「當你忘記今天的組隊約定時（事實），我覺得很焦急和失望（感受），我希望下次有變動能提早通知我（具體請求）。」", "「你這個人永遠都是自私又不守信用！」", "「無所謂啦（然後整星期冷戰不理他）。」", "「在公開群組發文嘲笑他最不負責任。」"],
          optsEn: ["'When today's meeting was missed (fact), I felt anxious and disappointed (feeling); could you message me earlier next time (request)?'", "'You are ALWAYS selfish and unreliable!'", "'Whatever' (then silently ignore them for a week)", "'Mock them publicly in the class group chat'"],
          ans: 0,
          expZh: "「事實 + 感受 + 具體請求」對事不對人，能避開「你永遠／你總是」的指責陷阱，讓對方把注意力放在解決問題上！",
          expEn: "Fact + Feeling + Concrete Request separates behavior from character attacks and invites constructive problem-solving."
        }
      ]
    },

    digital_ai_media: {
      nameZh: "人工智能、資訊素養與網絡安全探究", nameEn: "AI, Cybersecurity & Media Literacy Inquiry",
      promptZh: "試寫出一個偵測「假新聞／AI 深偽影片 (Deepfake)」的 5 步事實查核清單 (SIFT 法：Stop, Investigate, Find better coverage, Trace claims)！",
      promptEn: "Build a 5-step Fact-Checking Checklist (SIFT method) to spot viral misinformation and AI Deepfakes!",
      cases: [
        {
          stageZh: "① 概念深究：密碼熵值與暴力破解", stageEn: "1. Analysis: Password Entropy",
          qZh: "從資訊安全角度看，為什麼 16 字元隨機詞組 `Correct-Horse-72!` 比 8 字元看似複雜的 `P@ssw0rd` 安全數百萬倍？",
          qEn: "In cybersecurity, why is a 16-char passphrase like 'Correct-Horse-72!' millions of times stronger than an 8-char password like 'P@ssw0rd'?",
          optsZh: ["破解難度隨「密碼長度」呈指數級增長 (N^L)，而且 `P@ssw0rd` 早已被收錄在黑客字典攻擊清單中", "因為英文單字電腦無法讀取", "因為感嘆號只能用在長密碼", "8 字元密碼其實比 16 字元更安全"],
          optsEn: ["Brute-force combinations grow exponentially with LENGTH (N^L), and common substitutions like 'P@ssw0rd' sit at the top of hacker dictionaries", "Computers cannot read dictionary words", "Exclamation marks only work in long strings", "8-character passwords are actually stronger"],
          ans: 0,
          expZh: "密碼強度取決於「熵 (Entropy) = 長度 × log₂(字元集)」。每增加 1 個字元，組合數便乘數十倍；避開常見字典變體並開啟 2FA 雙重認證更是鐵律！",
          expEn: "Entropy scales exponentially with length. Combining length + unpredictability + 2FA stops both brute-force and dictionary attacks."
        },
        {
          stageZh: "② 實證推理：AI 分類器偏見 (Algorithmic Bias)", stageEn: "2. Investigation: AI Training Data Bias",
          qZh: "同學訓練一個 AI 影像分類器分辨「狼」與「哈士奇犬」，測試準確率竟高達 98%！但把一隻站在雪地上的哈士奇照片輸入時，AI 卻判成「狼」。最可能原因是？",
          qEn: "A student's AI classifier hits 98% accuracy distinguishing wolves vs huskies — yet misclassifies a husky standing on snow as a wolf! Why?",
          optsZh: ["訓練數據存在背景偏差（狼的照片幾乎都在雪地），AI 偷懶學到了「雪地 = 狼」的偽相關而非動物特徵", "AI 討厭哈士奇犬", "雪地反光會損壞電腦硬碟", "98% 準確率代表 AI 已經擁有真實智慧"],
          optsEn: ["Dataset bias: almost all wolf training photos had snowy backgrounds, so the AI learned 'snow = wolf' instead of canine anatomy", "The AI dislikes huskies", "White pixels corrupt computer memory", "98% accuracy guarantees real understanding"],
          ans: 0,
          expZh: "這是機器學習經典真實案例 (Ribeiro et al. 2016)！AI 並無人類常識，只會擬合數據中的統計相關性；「垃圾進，偏差出」(Bias In, Bias Out) 提醒我們必須審視訓練集多樣性。",
          expEn: "A famous real ML case! AI optimizes statistical shortcuts in training data — proving high test scores don't replace auditing dataset bias."
        },
        {
          stageZh: "③ 系統評鑑：演算法回音室與媒體偏見", stageEn: "3. Evaluation: Filter Bubbles & Lateral Reading",
          qZh: "面對一條在社交媒體獲 10 萬讚好、標題極度煽情的「震驚科學發現」帖文，資優數碼公民的第一步查證行動（橫向閱讀 Lateral Reading）是什麼？",
          qEn: "A sensational social media post claiming a 'Shocking Scientific Breakthrough' has 100k likes. What is the first step of 'Lateral Reading'?",
          optsZh: ["跳出該帖文開啟新分頁，查核發布機構背景，並比對至少兩間權威科學期刊／通訊社的獨立報道及原始論文", "看留言區人數夠不夠多，讚越多越真", "把整篇帖文再細讀五遍看文筆是否流暢", "立刻轉發給家人以防萬一"],
          optsEn: ["Leave the post, open new tabs to verify the source's credibility, and cross-check independent science journals or news agencies", "Trust it because 100k likes can't be wrong", "Reread the same post carefully for good grammar", "Forward it immediately just in case"],
          ans: 0,
          expZh: "史丹福大學研究發現：專業事實查核員不會只盯著單一網頁看美工，而是立刻「橫向開新分頁」追查來源信譽與交叉印證原始證據！",
          expEn: "Stanford research shows expert fact-checkers immediately open new tabs to investigate the source and trace primary evidence (Lateral Reading)."
        }
      ]
    },

    hk_community_transport: {
      nameZh: "香港城市規劃、交通與社區系統探究", nameEn: "Hong Kong Urban Systems & Heritage Inquiry",
      promptZh: "分析香港「鐵路＋物業發展」(Rail plus Property) 模式如何令港鐵無需政府常年巨額補貼，同時思考高密度社區面臨的熱島效應挑戰！",
      promptEn: "Analyze how Hong Kong's 'Rail + Property' model funds public transit and what urban heat-island trade-offs high-density living brings!",
      cases: [
        {
          stageZh: "① 概念深究：集體運輸空間效率", stageEn: "1. Analysis: Urban Transit Geometry",
          qZh: "香港面積僅約 1,114 km² 卻承載逾 740 萬人，仍能保持近 90% 市民依賴公共交通。從城市規劃角度，鐵路相較私家車的最大系統優勢是？",
          qEn: "Hong Kong houses 7.4M people in ~1,114 km² with ~90% public transit share. What is rail's biggest urban planning advantage over private cars?",
          optsZh: ["單位路寬載客量高出私家車數十倍，大幅節省寶貴土地與停車空間並顯著降低人均碳排放", "鐵路建設成本比普通馬路更便宜", "私家車無法行駛海底隧道", "地鐵完全不需要消耗任何電力"],
          optsEn: ["Move tens of times more passengers per meter of corridor, saving scarce urban land/parking while slashing per-capita emissions", "Subways are cheaper to build than asphalt roads", "Cars cannot use cross-harbour tunnels", "Trains consume zero electricity"],
          ans: 0,
          expZh: "一條單向重型鐵路每小時可載客逾 6–8 萬人，相當於 15–20 條高速公路行車線！這是香港能保留約 40% 郊野公園綠地的秘密武器。",
          expEn: "One rail track moves 60,000+ people/hr — equal to 15+ highway lanes — enabling Hong Kong to preserve ~40% of its land as country parks!"
        },
        {
          stageZh: "② 實證推理：分流收費與需求彈性", stageEn: "2. Investigation: Tunnel Congestion Economics",
          qZh: "香港三條過海隧道過去長期出現「紅隧極度塞車、西隧卻較暢通」現象，政府遂推行「不同時段不同收費」(三隧分流)。這運用了哪項經濟學原理？",
          qEn: "To fix severe Red Tunnel jams while the Western Tunnel stayed emptier, Hong Kong adopted time-varying tolls across all three tunnels. What principle is this?",
          optsZh: ["價格訊號引導需求分流：縮小隧道價差並在繁忙時段提高收費，鼓勵非必要車輛轉用替代隧道或改於非繁忙時段／乘搭公共交通", "所有司機都會停止過海", "收費越貴汽車引擎馬力越大", "只是為了增加隧道職員工作量"],
          optsEn: ["Price signals shift demand: narrowing toll gaps and pricing peak hours nudges flexible trips to off-peak times, alternate tunnels, or transit", "All drivers stop crossing the harbour", "Higher tolls make engines faster", "Only to create tollbooth jobs"],
          ans: 0,
          expZh: "道路容量是有限公共資源；「擠塞徵費」與「三隧分流」透過價格彈性平滑高峰需求，提升整體過海路網吞吐效率。",
          expEn: "Road capacity is finite; congestion pricing smooths peak demand via price elasticity, lifting total cross-harbour throughput."
        },
        {
          stageZh: "③ 系統評鑑：文物保育 vs 市區重建", stageEn: "3. Evaluation: Heritage Revitalization",
          qZh: "香港近年採用「活化歷史建築」(Adaptive Reuse，如大館、PMQ 元創方、雷生春) 而非單純拆卸重建或全面封存。這種策略的長遠價值是什麼？",
          qEn: "Hong Kong revitalized heritage sites like Tai Kwun and PMQ via Adaptive Reuse rather than demolishing or sealing them off. What is the key benefit?",
          optsZh: ["在保留社區集體記憶與建築特色的同時賦予現代文化與經濟功能，令保育具備財務與社會可持續性", "因為歷史建築結構堅固到永遠不需維修", "活化建築完全不需要任何規劃審批", "為了把舊樓改建成最高摩天大廈"],
          optsEn: ["Preserves collective memory & architecture while adding living cultural/economic value so conservation stays financially & socially sustainable", "Old buildings never need maintenance", "Adaptive reuse skips all safety codes", "To turn heritage sites into tall skyscrapers"],
          ans: 0,
          expZh: "「活態保育」在歷史真實性、公眾參與與可持續營運之間取得平衡，讓市民真正走進並珍惜城市歷史。",
          expEn: "Adaptive reuse balances historical authenticity, public access, and economic viability so heritage stays alive in community life."
        }
      ]
    },

    chinese_world_history: {
      nameZh: "中華文化、科技史與文明交流探究", nameEn: "History, Innovation & Civilizations Inquiry",
      promptZh: "比較造紙術、活字印刷術、指南針與火藥四大發明如何跨越絲綢之路傳至歐洲，並分析它們怎樣共同催化文藝復興與大航海時代！",
      promptEn: "Trace how Papermaking, Printing, the Compass, and Gunpowder traveled along trade networks to spark the Renaissance & Age of Exploration!",
      cases: [
        {
          stageZh: "① 概念深究：印刷術的知識爆炸效應", stageEn: "1. Analysis: Information Cost Collapse",
          qZh: "從雕版印刷發展至北宋畢昇的「活字印刷術」，對人類文明最大的深層影響是什麼？",
          qEn: "Beyond speed, what was the deepest systemic impact of advancing from woodblock printing to Bi Sheng's movable type?",
          optsZh: ["字模可重複拆組排版，大幅降低書籍複製成本與出錯率，加速跨地域知識累積、教育普及與科學交流", "活字印刷令所有人都不用學寫字", "它令紙張變得完全防水", "它只用來印製皇室印章"],
          optsEn: ["Reusable type slashed book production costs, democratizing literacy, preserving knowledge accurately, and accelerating scientific exchange", "People no longer needed to learn writing", "It made paper waterproof", "It was used only for imperial seals"],
          ans: 0,
          expZh: "正如今天的互聯網，造紙術＋印刷術是人類史上第一次「資訊複製邊際成本暴跌」的技術革命，推動平民科舉教育與全球文明躍升！",
          expEn: "Like the modern internet, paper + movable type collapsed the marginal cost of copying information, fueling mass literacy and science!"
        },
        {
          stageZh: "② 實證推理：一手史料 vs 二手詮釋", stageEn: "2. Investigation: Primary vs Secondary Sources",
          qZh: "歷史學家研究唐代長安市民的日常飲食與物價，以下哪項屬於最直接的「一手史料」(Primary Source)？",
          qEn: "A historian investigates daily food prices in Tang-dynasty Chang'an. Which item is a true PRIMARY source?",
          optsZh: ["敦煌莫高窟出土的唐代寺院賬簿原件與當時墓室壁畫", "2024 年出版的《大唐盛世》歷史科普漫畫", "現代電視劇中重現的長安夜市片段", "維基百科上關於唐朝的總結條目"],
          optsEn: ["Original Tang-era monastery accounting manuscripts unearthed at Dunhuang & period tomb murals", "A 2024 popular history comic about the Tang Dynasty", "A modern TV drama scene set in Chang'an", "A Wikipedia summary article on the Tang Dynasty"],
          ans: 0,
          expZh: "一手史料是事件發生當代留下的直接見證（文書、器物、碑刻、賬冊）；歷史偵探會交叉比對多份一手史料以排除作者偏見！",
          expEn: "Primary sources are contemporaneous artifacts/records. Skilled historians cross-verify multiple primary sources to detect bias."
        },
        {
          stageZh: "③ 系統評鑑：絲綢之路的多向交流", stageEn: "3. Evaluation: Bidirectional Cultural Exchange",
          qZh: "古代絲綢之路並非單純把中國絲綢運去西方的單行道。以下哪項最準確描述它的「雙向文明互鑑」特質？",
          qEn: "The Silk Road was never a one-way export of Chinese silk. Which statement best captures its bidirectional civilizational exchange?",
          optsZh: ["中國輸出絲綢、瓷器、造紙術與茶葉的同時，也引進了中亞與西域的葡萄、胡蘿蔔、胡琴、玻璃工藝、天文曆法與佛教藝術", "絲綢之路只運送絲綢與黃金，不交流任何技術或農作物", "商隊全程由同一位商人從長安一口氣走到羅馬", "絲綢之路只存在於漢朝 10 年間"],
          optsEn: ["Alongside exporting silk, porcelain, tea, and papermaking, China imported grapes, carrots, glassmaking, musical instruments, astronomy, and Buddhist art", "Only silk and gold ever moved along the route", "Single merchants always walked straight from Chang'an to Rome", "It existed for only 10 years during the Han dynasty"],
          ans: 0,
          expZh: "絲路是由無數綠洲城邦接力而成的跨歐亞貿易網，農作物、宗教藝術與科技在雙向接力中重塑了歐亞非三大洲！",
          expEn: "Operating as a relay network across oasis cities, the Silk Road transformed agriculture, art, and science across all of Afro-Eurasia!"
        }
      ]
    },

    geography_global_citizenship: {
      nameZh: "全球地理、貿易倫理與國際合作探究", nameEn: "Global Geography & Citizenship Inquiry",
      promptZh: "追蹤一杯 $40 港元的咖啡背後的「全球價值鏈」(Value Chain)，思考為何原材料農民往往只分得不到 $2，以及公平貿易如何改善此結構！",
      promptEn: "Map the Global Value Chain of a $40 cup of coffee — why do growers earn under $2, and how does Fair Trade address structural inequality?",
      cases: [
        {
          stageZh: "① 概念深究：地圖投影的幾何失真", stageEn: "1. Analysis: Map Projection Distortion",
          qZh: "在常見的「麥卡托投影」(Mercator Projection) 世界地圖上，格陵蘭島看起來竟然和整個非洲大陸差不多大，但實際非洲面積是格陵蘭的 14 倍！為何會出現這種失真？",
          qEn: "On a standard Mercator world map, Greenland looks nearly as big as Africa — yet Africa is actually 14× larger! Why does this distortion happen?",
          optsZh: ["把球面地球攤平到圓柱平面時無法同時保形又保面積；麥卡托為保留航海方向角精準，大幅放大了高緯度極地地區的面積", "因為非洲有一大半面積在水底", "因為以前測量員量錯了格陵蘭面積", "因為赤道附近地心吸力令地圖縮水"],
          optsEn: ["Flattening a 3D sphere cannot preserve both angles and area; Mercator keeps compass bearings true by hugely stretching high latitudes", "Half of Africa is underwater", "Early cartographers mismeasured Greenland", "Equatorial gravity shrinks maps"],
          ans: 0,
          expZh: "高斯「絕妙定理」證明球面無法無損展平！選擇地圖必須看用途：航海用保角投影（麥卡托），比較國土大小應用等積投影（如 Equal Earth）。",
          expEn: "Gauss's Theorema Egregium proves no flat map can preserve both angles and area simultaneously — always match projection to purpose!"
        },
        {
          stageZh: "② 實證推理：公平貿易 (Fair Trade) 經濟機制", stageEn: "2. Investigation: Fair Trade Economics",
          qZh: "「公平貿易」(Fair Trade) 認證產品的售價通常略高於一般商品，它與單純捐款救濟 (Charity) 相比，最根本的結構分別是什麼？",
          qEn: "Fair Trade products cost slightly more than standard goods. How does Fair Trade structurally differ from pure charity?",
          optsZh: ["透過「最低保證收購價」與社區發展溢價建立可持續商業夥伴關係，讓發展中國家農民靠尊嚴勞動投資教育與環保農業", "公平貿易只是把錢直接平均派發，不需種植作物", "公平貿易商品免除所有運費與關稅", "公平貿易要求農民永遠不能使用現代工具"],
          optsEn: ["Guarantees a floor price + community premium via sustainable trade, empowering farmers to invest in schools and eco-farming with dignity", "It hands out cash without growing crops", "Fair Trade goods pay zero shipping fees", "It forbids farmers from using modern tools"],
          ans: 0,
          expZh: "「授人以魚不如授人以漁，更要確保漁場規則公平」！公平貿易在市場波動時為小農兜底，打破貧窮與童工惡性循環。",
          expEn: "Fair Trade replaces short-term dependency with stable floor prices and community premiums that break generational poverty cycles."
        },
        {
          stageZh: "③ 系統評鑑：大灣區互補協同效應", stageEn: "3. Evaluation: Regional Synergy (GBA)",
          qZh: "粵港澳大灣區「9+2」城市群為何強調各城市「錯位發展、優勢互補」，而不是讓 11 個城市全部複製一模一樣的產業？",
          qEn: "Why does the Greater Bay Area ('9+2' cities) emphasize complementary specialization rather than having all 11 cities copy the exact same industry?",
          optsZh: ["結合香港國際金融/普通法/科研、深圳科創硬件、東莞佛山先進製造與澳門文旅，能發揮「比較優勢」產生 1+1 > 2 的協同效應", "因為法例禁止兩個城市做同一個行業", "因為高鐵只能運送金融文件不能載客", "城市分工可以令所有商品免費"],
          optsEn: ["Combining HK's international finance/law/R&D, Shenzhen's tech innovation, Pearl River manufacturing, and Macao's tourism unlocks Comparative Advantage synergy", "Laws ban two cities from sharing any sector", "High-speed rail only carries cargo", "Specialization makes all goods free"],
          ans: 0,
          expZh: "經濟學「比較優勢」(Comparative Advantage) 指出：把香港的基礎科研、國際融資與內地完整供應鏈對接，能大幅縮短從實驗室到量產的創新週期！",
          expEn: "Comparative Advantage links Hong Kong's global finance & basic research with Pearl River Delta manufacturing, accelerating innovation!"
        }
      ]
    },

    civics_law_economics: {
      nameZh: "公民法治、理財經濟與權利責任探究", nameEn: "Civics, Rule of Law & Financial Literacy Inquiry",
      promptZh: "假設你獲得 $2,000 利是錢，設計一份「需要 (Needs) / 想要 (Wants) / 儲蓄投資 / 公益分享」四帳戶理財計劃，並計算若以年複利 5% 滾存 10 年的增長！",
      promptEn: "Allocate a $2,000 windfall across Needs, Wants, Saving/Investing, and Giving — and project 10-year growth at 5% compound interest!",
      cases: [
        {
          stageZh: "① 概念深究：機會成本 (Opportunity Cost)", stageEn: "1. Analysis: Opportunity Cost",
          qZh: "週末你有 2 小時空閒，心目中排序依次是：① 參加免費編程工作坊（最想）、② 去圖書館看科幻小說（次選）、③ 打機（第三選）。你選了 ①，這項選擇的「機會成本」是什麼？",
          qEn: "You have 2 free hours and rank options: (1) Free coding workshop, (2) Sci-fi reading at library, (3) Video games. Choosing (1), what is your Opportunity Cost?",
          optsZh: ["所放棄選項中價值最高的那一個——即「去圖書館看科幻小說」（不是②+③總和！）", "同時失去 ② 和 ③ 兩件事", "因為工作坊免費，所以機會成本是 $0", "機會成本就是打機失去的分數"],
          optsEn: ["The single HIGHEST-valued alternative forgone — reading sci-fi at the library (NOT both #2 and #3 combined!)", "Losing both #2 and #3 together", "$0 because the workshop is free", "Only the video game score"],
          ans: 0,
          expZh: "經濟學核心概念：時間永遠是稀缺資源，免費活動也有機會成本！而且你本來就只能二選一，故機會成本只算「次佳選擇」(Highest-valued option forgone)。",
          expEn: "Even free events cost scarce time! Opportunity cost is strictly the single highest-valued alternative you gave up."
        },
        {
          stageZh: "② 實證推理：權利的合理界限", stageEn: "2. Investigation: Balancing Rights & Duties",
          qZh: "憲法與《基本法》保障公民言論自由，但為何法律仍禁止在滿座戲院裡惡作劇大喊「著火呀！」或在網上散播捏造的誹謗言論？",
          qEn: "Constitutions protect freedom of expression, yet laws still prohibit falsely shouting 'Fire!' in a crowded theater or publishing malicious defamation. Why?",
          optsZh: ["任何個人自由的界限在於「不損害他人的安全、名譽與合法權益」，權利與法治責任相輔相成", "因為戲院內禁止任何說話", "法律規定只有成年人才有權利", "言論自由只適用於報紙"],
          optsEn: ["Individual freedoms end where they endanger others' safety, reputation, or lawful rights — rights and legal responsibilities go hand in hand", "Speaking is completely banned in theaters", "Only adults have legal rights", "Freedom of speech applies only to print newspapers"],
          ans: 0,
          expZh: "法治精神的核心在於平衡多元權利：行使自由時必須承擔不傷害公共安全與他人尊嚴的相應義務。",
          expEn: "Under the Rule of Law, exercising personal freedoms carries the reciprocal duty not to harm public safety or others' rights."
        },
        {
          stageZh: "③ 系統評鑑：理智消費與沉沒成本陷阱", stageEn: "3. Evaluation: Sunk Cost Fallacy",
          qZh: "你花 $120 買了一張電影票，看了一小時後發現電影極其無聊沉悶。朋友說「已經付了 $120，為了不浪費錢，一定要硬著頭皮看完剩餘一小時！」這種想法犯了什麼經濟學謬誤？",
          qEn: "You paid $120 for a movie ticket, and after an hour it's awful. A friend says 'Stay the second hour so you don't waste the $120!' What fallacy is this?",
          optsZh: ["沉沒成本謬誤 (Sunk Cost Fallacy)：$120 已經無法退回，明智決策應只比較「未來一小時」留在戲院還是去做更有意義的事", "這是非常精明的省錢投資", "留下來看完能把 $120 變回 $240", "通貨膨脹效應"],
          optsEn: ["Sunk Cost Fallacy: the $120 is already unrecoverable — rational decisions compare ONLY future value for your next hour", "Smart financial discipline", "Staying doubles the $120 value", "Inflation effect"],
          ans: 0,
          expZh: "理性決策向前看！已花掉且無法收回的錢稱為「沉沒成本」，為了不想浪費過去的錢而繼續浪費未來寶貴的時間，只會雙重虧損。",
          expEn: "Rational decisions look forward! Throwing away future hours just because past money is unrecoverable doubles the loss."
        }
      ]
    },

    school_family_growth: {
      nameZh: "自主學習、時間管理與生涯規劃探究", nameEn: "Metacognition, Self-Regulation & Growth Inquiry",
      promptZh: "運用「費曼學習法」(Feynman Technique)：把你本週學過最難的一個概念，用 3 句連小一學生都聽得懂的白話講解出來，找出自己卡住的知識盲點！",
      promptEn: "Apply the Feynman Technique: explain the hardest concept you learned this week in 3 plain sentences to reveal any hidden gaps!",
      cases: [
        {
          stageZh: "① 概念深究：艾賓浩斯遺忘曲線與間隔重複", stageEn: "1. Analysis: Spaced Repetition Science",
          qZh: "認知心理學實驗比較兩種溫習法（總時數同樣是 4 小時）：甲組在考前一晚連續死背 4 小時；乙組分 4 天每天專注溫習 1 小時並自我測驗。一週後誰記憶更牢？",
          qEn: "Two groups study 4 total hours: Group A crams 4 hours the night before; Group B studies 1 hour across 4 days with self-quizzing. Who retains far more a week later?",
          optsZh: ["乙組（間隔重複 Spaced Repetition + 主動提取測試 Active Recall 能強化大腦長期神經突觸連結）", "甲組（考前一晚全部塞進腦袋最集中）", "兩組因為總時數都是 4 小時，記憶效果完全一樣", "看運氣，和溫習方法無關"],
          optsEn: ["Group B — Spaced Repetition + Active Recall physically strengthen long-term neural consolidation during sleep", "Group A, because cramming keeps everything fresh", "Identical, since total hours are both 4", "Pure luck, unrelated to strategy"],
          ans: 0,
          expZh: "腦科學實證：每次「稍微快忘記時主動回想」(Active Recall) 加上夜間睡眠鞏固，記憶留存率比單次熬夜填鴨高出 2–3 倍！",
          expEn: "Retrieving knowledge across spaced intervals + sleep consolidation yields 2–3× better long-term retention than cramming!"
        },
        {
          stageZh: "② 實證推理：艾森豪威爾時間四象限", stageEn: "2. Investigation: Eisenhower Matrix Priority",
          qZh: "資優生常面對海量興趣班、專題比賽與功課。按照「艾森豪威爾矩陣」(重要 vs 緊急)，以下哪類任務最決定你半年後的長遠躍升，卻最容易被拖延？",
          qEn: "In the Eisenhower Priority Matrix (Important vs Urgent), which quadrant drives your biggest long-term growth yet is most often procrastinated?",
          optsZh: ["「重要但不緊急」象限（例如長期閱讀、專題研究規劃、運動與建立知識系統）", "「不重要但緊急」象限（例如即時回覆無關痛癢的群組訊息）", "「不重要也不緊急」象限（例如漫無目的刷短片）", "只有明天截止的作業才值得做"],
          optsEn: ["Important & NOT Urgent (deep reading, long-term STEM projects, exercise, building systems)", "Urgent & Not Important (trivial chat notifications)", "Neither Important nor Urgent (aimless scrolling)", "Only tasks due tomorrow matter"],
          ans: 0,
          expZh: "把精力提前投入「重要但不緊急」象限，就能減少救火式的「緊急危機」，這是頂尖學者與領袖的核心時間管理秘訣！",
          expEn: "Investing early in 'Important, Not Urgent' work prevents constant last-minute crises — the hallmark of top self-directed learners!"
        },
        {
          stageZh: "③ 系統評鑑：團隊協作與互補分工", stageEn: "3. Evaluation: High-Performing Teamwork",
          qZh: "升中後或進行 STEM 比賽分組時，如果組內有同學擅長數理編程、有同學擅長視覺設計、有同學擅長演講匯報，最有效的組長領導方式是？",
          qEn: "On a STEM competition team with a coder, a visual designer, and a persuasive speaker, what is the strongest team leadership strategy?",
          optsZh: ["按各人優勢明確分工與訂立中期檢查點，同時安排短暫交叉互評，確保所有人都理解專題核心並互相補位", "由最叻的組長自己一個人包辦全部工作最省時間", "用抽籤決定誰做哪部分才叫公平", "等到最後一天才各自把簡報拼在一起"],
          optsEn: ["Align roles to strengths with shared milestones AND brief peer cross-checks so everyone understands the whole project", "Let the smartest leader do 100% of the work alone", "Assign roles purely by random lottery", "Merge slides together only on the final night"],
          ans: 0,
          expZh: "真正的卓越不是單打獨鬥，而是透過清晰里程碑與跨領域互評，把團隊多元天賦放大成超越個人的集體智慧！",
          expEn: "Great leadership multiplies diverse strengths via clear milestones and cross-reviews, creating collective mastery beyond any solo effort."
        }
      ]
    }
  };

  var SUITE = SUITES[DOMAIN] || SUITES.school_family_growth;

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"solved":{}}');
    } catch (e) {
      return { solved: {} };
    }
  }
  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("kyc-gifted-gs-style")) return;
    var st = document.createElement("style");
    st.id = "kyc-gifted-gs-style";
    st.textContent = [
      "#kyc-gs-pill{position:fixed;top:12px;left:12px;z-index:9998;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9999px;background:linear-gradient(135deg,#0d9488,#0284c7);color:#fff;font:700 13px/1.2 'Noto Sans TC','Segoe UI',sans-serif;border:2px solid rgba(255,255,255,.35);box-shadow:0 8px 24px rgba(2,132,199,.32);cursor:pointer;white-space:nowrap;transition:transform .15s ease,box-shadow .15s ease;}",
      "#kyc-gs-pill.kyc-pill-compact{padding:5px 10px;font-size:11.5px;border-width:1.5px;box-shadow:0 4px 14px rgba(2,132,199,.28);}",
      "#kyc-gs-pill:hover{transform:translateY(-1px) scale(1.03);box-shadow:0 12px 28px rgba(2,132,199,.42);}",
      "#kyc-gs-wrap{max-width:920px;margin:28px auto 16px;padding:0 16px;font-family:'Noto Sans TC','Segoe UI',system-ui,sans-serif;box-sizing:border-box;}",
      "#kyc-gs-wrap.kyc-gs-modal-open{position:fixed;inset:0;z-index:10000;max-width:none;margin:0;padding:24px 16px;background:rgba(2,6,23,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);overflow-y:auto;display:flex;align-items:flex-start;justify-content:center;}",
      "#kyc-gs-wrap.kyc-gs-modal-open .kyc-gs-card{width:100%;max-width:900px;margin:auto 0;}",
      ".kyc-gs-close{display:none;padding:6px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#f8fafc;font-size:13px;font-weight:800;cursor:pointer;}",
      "#kyc-gs-wrap.kyc-gs-modal-open .kyc-gs-close{display:inline-flex;align-items:center;gap:4px;}",
      ".kyc-gs-card{background:linear-gradient(145deg,#042f2e 0%,#0f172a 55%,#0c4a6e 100%);color:#f8fafc;border-radius:24px;padding:24px;border:2px solid rgba(45,212,191,.38);box-shadow:0 20px 45px rgba(15,23,42,.26);}",
      ".kyc-gs-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;}",
      ".kyc-gs-top-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".kyc-gs-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:9999px;background:rgba(45,212,191,.16);color:#99f6e4;border:1px solid rgba(45,212,191,.42);font-size:12px;font-weight:800;}",
      ".kyc-gs-title{font-size:20px;font-weight:900;margin:6px 0 0;background:linear-gradient(90deg,#5eead4,#7dd3fc,#fde68a);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}",
      ".kyc-gs-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;}",
      ".kyc-gs-tab{padding:8px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#cbd5e1;font-size:12.5px;font-weight:800;cursor:pointer;transition:all .15s;}",
      ".kyc-gs-tab.active{background:#2dd4bf;color:#042f2e;border-color:#99f6e4;}",
      ".kyc-gs-q{background:rgba(15,23,42,.58);border:1px solid rgba(148,163,184,.25);border-radius:16px;padding:18px;font-size:16px;line-height:1.68;font-weight:700;color:#fff;margin-bottom:14px;}",
      ".kyc-gs-opts{display:flex;flex-direction:column;gap:9px;margin-bottom:14px;}",
      ".kyc-gs-opt{padding:13px 16px;border-radius:14px;border:1.5px solid rgba(148,163,184,.28);background:rgba(30,41,59,.84);color:#f8fafc;font-size:14.5px;line-height:1.5;font-weight:700;text-align:left;cursor:pointer;transition:all .15s;}",
      ".kyc-gs-opt:hover:not(:disabled){border-color:#2dd4bf;background:rgba(13,148,136,.35);}",
      ".kyc-gs-opt.ok{background:rgba(16,185,129,.28);border-color:#34d399;color:#a7f3d0;}",
      ".kyc-gs-opt.bad{background:rgba(244,63,94,.28);border-color:#fb7185;color:#fecdd3;}",
      ".kyc-gs-exp{padding:14px 16px;border-radius:14px;font-size:14px;line-height:1.65;margin-bottom:14px;}",
      ".kyc-gs-exp.ok{background:rgba(6,95,70,.38);border:1px solid rgba(52,211,153,.5);color:#d1fae5;}",
      ".kyc-gs-exp.no{background:rgba(120,53,15,.42);border:1px solid rgba(251,191,36,.5);color:#fef3c7;}",
      ".kyc-gs-prompt{padding:14px 16px;border-radius:14px;background:rgba(14,116,144,.25);border:1px dashed rgba(125,211,252,.45);color:#e0f2fe;font-size:13.5px;line-height:1.6;}",
      ".kyc-gs-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;}",
      ".kyc-gs-btn{padding:8px 15px;border-radius:11px;border:none;font-size:13px;font-weight:800;cursor:pointer;}"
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
        var wFull = Math.ceil(rectFull.width || 168);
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
        var wCmp = Math.ceil(rectCmp.width || 128);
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
    if (document.getElementById("kyc-gs-wrap")) return;
    injectStyles();

    var lang = "zh";
    var idx = 0;
    var prog = loadProgress();
    var pickedMap = {};

    var pill = document.createElement("button");
    pill.id = "kyc-gs-pill";
    pill.type = "button";
    pill.textContent = "🔬 資優高階探究";
    document.body.appendChild(pill);

    var wrap = document.createElement("section");
    wrap.id = "kyc-gs-wrap";
    wrap.setAttribute("aria-label", "Gifted STEM & Critical Inquiry Lab");
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(wrap, footer);
    } else {
      document.body.appendChild(wrap);
    }

    var antiOverlap = createAntiOverlapController(pill, wrap);

    pill.addEventListener("click", function () {
      if (isLockedViewport()) {
        wrap.classList.toggle("kyc-gs-modal-open");
      } else {
        wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    wrap.addEventListener("click", function (ev) {
      if (ev.target === wrap && wrap.classList.contains("kyc-gs-modal-open")) {
        wrap.classList.remove("kyc-gs-modal-open");
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && wrap.classList.contains("kyc-gs-modal-open")) {
        wrap.classList.remove("kyc-gs-modal-open");
      }
    });

    function render() {
      var isZh = lang === "zh";
      var c = SUITE.cases[idx];
      var solvedCount = Object.keys(prog.solved || {}).length;
      var picked = pickedMap[idx];
      pill.textContent = isZh ? "🔬 資優高階探究 (" + solvedCount + "/3)" : "🔬 Gifted Inquiry (" + solvedCount + "/3)";

      wrap.innerHTML = "";
      var card = document.createElement("div");
      card.className = "kyc-gs-card";

      // Header
      var top = document.createElement("div");
      top.className = "kyc-gs-top";
      var left = document.createElement("div");
      var badge = document.createElement("div");
      badge.className = "kyc-gs-badge";
      badge.textContent = "🔬 " + GRADE + " " + (isZh ? "資優高階思維實驗室 · " + SUITE.nameZh : "Gifted STEM & Inquiry · " + SUITE.nameEn);
      var title = document.createElement("h2");
      title.className = "kyc-gs-title";
      title.textContent = isZh ? "高階探究：概念深究 → 公平測試 → 系統評鑑" : "Higher-Order Inquiry: Analysis → Fair Test → Systems Evaluation";
      left.appendChild(badge);
      left.appendChild(title);

      var actions = document.createElement("div");
      actions.className = "kyc-gs-top-actions";
      var langBtn = document.createElement("button");
      langBtn.type = "button";
      langBtn.className = "kyc-gs-btn";
      langBtn.style.background = "rgba(255,255,255,.12)";
      langBtn.style.color = "#e2e8f0";
      langBtn.textContent = isZh ? "Switch to EN (" + solvedCount + "/3)" : "切換中文 (" + solvedCount + "/3)";
      langBtn.addEventListener("click", function () {
        lang = isZh ? "en" : "zh";
        render();
      });
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "kyc-gs-close";
      closeBtn.textContent = isZh ? "✕ 關閉" : "✕ Close";
      closeBtn.addEventListener("click", function () {
        wrap.classList.remove("kyc-gs-modal-open");
      });
      actions.appendChild(langBtn);
      actions.appendChild(closeBtn);

      top.appendChild(left);
      top.appendChild(actions);
      card.appendChild(top);

      // Stage tabs
      var tabs = document.createElement("div");
      tabs.className = "kyc-gs-tabs";
      SUITE.cases.forEach(function (item, i) {
        var tb = document.createElement("button");
        tb.type = "button";
        tb.className = "kyc-gs-tab" + (i === idx ? " active" : "");
        var doneMark = prog.solved && prog.solved[i] ? " ✓" : "";
        tb.textContent = (isZh ? item.stageZh : item.stageEn) + doneMark;
        tb.addEventListener("click", function () {
          idx = i;
          render();
        });
        tabs.appendChild(tb);
      });
      card.appendChild(tabs);

      // Question
      var q = document.createElement("div");
      q.className = "kyc-gs-q";
      q.textContent = isZh ? c.qZh : c.qEn;
      card.appendChild(q);

      // Options (deterministic shuffled order per stage so correct answer isn't always A!)
      var orderSeed = (TOPIC_DIR.length + idx * 3 + 1) % 4;
      var perm = [0, 1, 2, 3].map(function (k) { return (k + orderSeed) % 4; });
      var letters = ["A", "B", "C", "D"];
      var optList = isZh ? c.optsZh : c.optsEn;
      var optsDiv = document.createElement("div");
      optsDiv.className = "kyc-gs-opts";

      perm.forEach(function (origIdx, dispIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kyc-gs-opt";
        if (picked !== undefined) {
          btn.disabled = true;
          if (origIdx === c.ans) btn.className += " ok";
          else if (origIdx === picked) btn.className += " bad";
        }
        btn.textContent = letters[dispIdx] + ".  " + optList[origIdx];
        btn.addEventListener("click", function () {
          if (pickedMap[idx] !== undefined) return;
          pickedMap[idx] = origIdx;
          if (origIdx === c.ans) {
            prog.solved = prog.solved || {};
            prog.solved[idx] = true;
            saveProgress(prog);
          }
          render();
        });
        optsDiv.appendChild(btn);
      });
      card.appendChild(optsDiv);

      if (picked !== undefined) {
        var isOk = picked === c.ans;
        var exp = document.createElement("div");
        exp.className = "kyc-gs-exp " + (isOk ? "ok" : "no");
        var h = document.createElement("div");
        h.style.fontWeight = "900";
        h.style.marginBottom = "4px";
        h.textContent = isOk
          ? (isZh ? "🎉 精準科學思維！完全擊破核心概念！" : "🎉 Sharp scientific reasoning!")
          : (isZh ? "🔍 好機會深化理解！看看背後的科學原理：" : "🔍 Great learning moment — here is the underlying science:");
        var p = document.createElement("div");
        p.textContent = isZh ? c.expZh : c.expEn;
        exp.appendChild(h);
        exp.appendChild(p);
        card.appendChild(exp);
      }

      // Socratic Open-Ended Research Extension Prompt
      var pr = document.createElement("div");
      pr.className = "kyc-gs-prompt";
      pr.innerHTML = "";
      var prTitle = document.createElement("strong");
      prTitle.textContent = isZh ? "🚀 蘇格拉底資優延伸任務：" : "🚀 Socratic Extension Challenge: ";
      var prBody = document.createElement("span");
      prBody.textContent = isZh ? SUITE.promptZh : SUITE.promptEn;
      pr.appendChild(prTitle);
      pr.appendChild(prBody);
      card.appendChild(pr);

      // Next stage button
      var bar = document.createElement("div");
      bar.className = "kyc-gs-bar";
      var statTxt = document.createElement("span");
      statTxt.style.fontSize = "12px";
      statTxt.style.color = "#99f6e4";
      statTxt.style.fontWeight = "700";
      statTxt.textContent = isZh
        ? "進度：" + solvedCount + " / 3 階探究達成" + (solvedCount === 3 ? " 🏆 已獲本課題資優科學徽章！" : "")
        : "Mastery: " + solvedCount + " / 3 stages completed" + (solvedCount === 3 ? " 🏆 Topic Gifted Badge Earned!" : "");
      var nxt = document.createElement("button");
      nxt.type = "button";
      nxt.className = "kyc-gs-btn";
      nxt.style.background = "linear-gradient(135deg,#2dd4bf,#0ea5e9)";
      nxt.style.color = "#042f2e";
      nxt.textContent = isZh ? "下一階探究 →" : "Next Inquiry Stage →";
      nxt.addEventListener("click", function () {
        idx = (idx + 1) % SUITE.cases.length;
        render();
      });
      bar.appendChild(statTxt);
      bar.appendChild(nxt);
      card.appendChild(bar);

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
