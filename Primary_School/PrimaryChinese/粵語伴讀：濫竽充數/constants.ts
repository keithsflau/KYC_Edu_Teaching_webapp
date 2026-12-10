import { StorySegment, VocabWord } from './types';

export const STORY_TITLE = "濫竽充數";

export const STORY_CONTENT: StorySegment[] = [
  {
    id: 1,
    text: "戰國時，齊國的君主宣王很愛聽音樂，尤其喜歡聽用竽吹奏的悠揚悅耳的樂曲。因此，宣王專門成立了一支由三百名吹竽樂師組成的樂隊，隨時給他吹奏。"
  },
  {
    id: 2,
    text: "當時有位南郭先生，聽說宣王給樂師的報酬很優厚，便假扮成吹竽樂師，混進樂隊裏。每當樂隊演出的時候，他便拿着竽，裝作很賣力吹奏的樣子。因為人太多，所以別人都不知道他根本不會吹竽。"
  },
  {
    id: 3,
    text: "後來齊宣王去世了，他的兒子繼承了王位。這位新國君和他的父親一樣，喜歡聽吹竽，但他只喜歡聽獨奏。於是，他把樂師召來，叫他們一個一個地為自己吹奏。"
  },
  {
    id: 4,
    text: "南郭先生心裏暗暗叫苦：如果自己單獨吹奏，必定會露出馬腳。他擔心新國君一旦發現自己是騙子，肯定會很生氣，說不定還會殺了自己呢！"
  },
  {
    id: 5,
    text: "南郭先生愈想愈害怕，於是趁別人不注意時，偷偷地溜走了。"
  }
];

export const VOCAB_LIST: VocabWord[] = [
  { char: "濫", jyutping: "laam6", definition: "過度、無節制；引申為不合標準而冒充" },
  { char: "竽", jyutping: "jyu4", definition: "古代一種竹製吹奏樂器，形似笙" },
  { char: "充", jyutping: "cung1", definition: "擔任、充當、冒充" },
  { char: "數", jyutping: "sou3", definition: "數目、名額（作動詞「計算」時讀 sou2）" },
  { char: "齊", jyutping: "cai4", definition: "戰國七雄之一（齊國）" },
  { char: "奏", jyutping: "zau3", definition: "演奏音樂" },
  { char: "悠", jyutping: "jau4", definition: "長久、閒適（如「悠揚」指樂聲婉轉動聽）" },
  { char: "扮", jyutping: "baan6", definition: "裝扮、假裝" },
  { char: "溜", jyutping: "lau1（口語）／lau6（文讀）", definition: "偷偷離開、悄悄跑掉" }
];
