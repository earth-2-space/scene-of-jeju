// 시연용 다국어. 1차 범위는 상단 메뉴·배너·홈 화면만이에요(나머지 페이지는 한국어).
// 번역은 검수 전이에요. 중국어는 대만·홍콩·싱가포르 손님 기준으로 번체를 먼저 넣었어요(간체는 같은 모양으로 한 줄 추가).

export const DEMO_LANGS = ["ko", "en", "ja", "zh-Hant"] as const;
export type DemoLang = (typeof DEMO_LANGS)[number];

export const LANG_NAME: Record<DemoLang, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  "zh-Hant": "中文(繁體)",
};

/** 드롭다운 오른쪽에 붙는 짧은 표기 */
export const LANG_SHORT: Record<DemoLang, string> = {
  ko: "KO",
  en: "EN",
  ja: "JA",
  "zh-Hant": "繁",
};

export function isDemoLang(v: unknown): v is DemoLang {
  return typeof v === "string" && (DEMO_LANGS as readonly string[]).includes(v);
}

type JourneyStep = { title: string; desc: string };

type Dict = {
  banner: string;
  reset: string;
  login: string;
  studio: string;
  language: string;
  koreanOnly: string;
  reviewNote: string;
  heroSub: string;
  bookCta: string;
  galleryCta: string;
  journeyTitle: string;
  journeySub: string;
  /** 고르기 · 물들이기 · 받기 · 걸기 */
  journey: [JourneyStep, JourneyStep, JourneyStep, JourneyStep];
  ritualTitle: string;
  ritualDesc: string;
  scenesTitle: string;
  scenesDesc: string;
  colorsTitle: string;
  colorsDesc: string;
  storyTitle: string;
  storyDesc: string;
  labTitle: string;
  labDesc: string;
  more: string;
  perPerson: string;
  book: string;
  rituals: Record<"plant-flower" | "plant-green" | "blue-landscape" | "blue-tiedye", string>;
};

export const DICT: Record<DemoLang, Dict> = {
  ko: {
    banner: "시연용 화면이에요 · 가입과 결제는 실제로 되지 않아요",
    reset: "처음으로",
    login: "로그인",
    studio: "내 작업실",
    language: "언어",
    koreanOnly: "",
    reviewNote: "",
    heroSub:
      "씬오브제주는 2024-2027 제주 웰니스 관광지로 선정되었으며, 자연을 직접 손으로 느끼며 몸과 마음 모두 힐링할 수 있는 공간입니다.",
    bookCta: "리추얼 예약하기",
    galleryCta: "전시실 둘러보기",
    journeyTitle: "한 장면이 태어나기까지",
    journeySub: "예약부터 전시까지, 한곳에서 이어져요.",
    journey: [
      { title: "고르기", desc: "리추얼과 회차를 고르고 한 분씩 예약해요." },
      { title: "물들이기", desc: "두 시간 동안 장면집과 함께 물들여요." },
      { title: "받기", desc: "사진과 탄생기록서가 내 작업실에 모여요." },
      { title: "걸기", desc: "허락한 장면만 전시실에 걸려요." },
    ],
    ritualTitle: "리추얼",
    ritualDesc: "꽃 · 잎 · 쪽, 네 가지 중 하나를 골라 두 시간 동안 물들여요.",
    scenesTitle: "장면들",
    scenesDesc: "손님이 허락한 작품만 걸려요.",
    colorsTitle: "자연도감",
    colorsDesc: "색을 품은 제주의 자연을 카드로 모아요.",
    storyTitle: "브랜드 이야기",
    storyDesc: "새 작업과 계절의 소식",
    labTitle: "감염색 연구노트",
    labDesc: "감 · 햇빛 · 바람 · 물로만 하는 제주 전통 염색을 기록해요.",
    more: "더 보기",
    perPerson: "1인",
    book: "예약하기",
    rituals: {
      "plant-flower": "플라워 리추얼",
      "plant-green": "그린 리추얼",
      "blue-landscape": "블루 리추얼 · 푸른 풍경",
      "blue-tiedye": "블루 리추얼 · 타이다이",
    },
  },
  en: {
    banner: "Demo only · sign-up and payment are simulated",
    reset: "Start over",
    login: "Sign in",
    studio: "My studio",
    language: "Language",
    koreanOnly: "This page is shown in Korean for the demo.",
    reviewNote: "Translation not yet reviewed",
    heroSub:
      "Scene of Jeju was selected as a 2024–2027 Jeju wellness destination — a place to feel nature with your own hands and rest both body and mind.",
    bookCta: "Book a ritual",
    galleryCta: "See the gallery",
    journeyTitle: "How a scene is born",
    journeySub: "From booking to gallery, all in one place.",
    journey: [
      { title: "Choose", desc: "Pick a ritual and a time — one booking per person." },
      { title: "Dye", desc: "Spend two hours dyeing alongside your scene book." },
      { title: "Keep", desc: "Your photos and birth certificate gather in your studio." },
      { title: "Share", desc: "Only the scenes you allow go up in the gallery." },
    ],
    ritualTitle: "Rituals",
    ritualDesc: "Flower, leaf or indigo — choose one of four and dye for two hours.",
    scenesTitle: "Scenes",
    scenesDesc: "Only works their makers chose to share.",
    colorsTitle: "Nature guide",
    colorsDesc: "Collect Jeju's color-bearing plants as cards.",
    storyTitle: "Story",
    storyDesc: "New work and seasonal notes",
    labTitle: "Persimmon dye lab notes",
    labDesc: "Recording Jeju's traditional dye made only with persimmon, sun, wind and water.",
    more: "See more",
    perPerson: "per person",
    book: "Book",
    rituals: {
      "plant-flower": "Flower ritual",
      "plant-green": "Leaf ritual",
      "blue-landscape": "Blue ritual · Blue landscape",
      "blue-tiedye": "Blue ritual · Tie-dye",
    },
  },
  ja: {
    banner: "デモ画面です · 登録と決済は実際には行われません",
    reset: "最初から",
    login: "ログイン",
    studio: "マイアトリエ",
    language: "言語",
    koreanOnly: "このページはデモでは韓国語のみです。",
    reviewNote: "翻訳は確認前です",
    heroSub:
      "Scene of Jejuは2024–2027年済州ウェルネス観光地に選ばれました。自然を自分の手で感じ、心と体を癒やせる場所です。",
    bookCta: "リチュアルを予約する",
    galleryCta: "ギャラリーを見る",
    journeyTitle: "ひとつのシーンが生まれるまで",
    journeySub: "予約から展示まで、ひとつの場所でつながります。",
    journey: [
      { title: "選ぶ", desc: "リチュアルと時間を選び、お一人ずつ予約します。" },
      { title: "染める", desc: "シーンブックと一緒に、2時間かけて染めます。" },
      { title: "受け取る", desc: "写真と誕生証明書がマイアトリエに集まります。" },
      { title: "飾る", desc: "許可したシーンだけがギャラリーに飾られます。" },
    ],
    ritualTitle: "リチュアル",
    ritualDesc: "花・葉・藍の4つから選び、2時間かけて染めます。",
    scenesTitle: "シーン",
    scenesDesc: "作り手が公開を選んだ作品だけを展示します。",
    colorsTitle: "自然図鑑",
    colorsDesc: "色を宿す済州の自然をカードに集めます。",
    storyTitle: "ストーリー",
    storyDesc: "新しい作品と季節の便り",
    labTitle: "柿渋染め研究ノート",
    labDesc: "柿・日光・風・水だけで染める済州の伝統染色を記録します。",
    more: "もっと見る",
    perPerson: "1名",
    book: "予約",
    rituals: {
      "plant-flower": "フラワー・リチュアル",
      "plant-green": "リーフ・リチュアル",
      "blue-landscape": "ブルー・リチュアル(青い風景)",
      "blue-tiedye": "ブルー・リチュアル(タイダイ)",
    },
  },
  "zh-Hant": {
    banner: "示範畫面 · 註冊與付款不會實際進行",
    reset: "重新開始",
    login: "登入",
    studio: "我的工作室",
    language: "語言",
    koreanOnly: "此頁面在示範中僅提供韓文。",
    reviewNote: "翻譯尚未校對",
    heroSub: "Scene of Jeju 獲選為 2024–2027 濟州健康觀光景點，是一個能親手感受自然、療癒身心的空間。",
    bookCta: "預約染色體驗",
    galleryCta: "逛逛線上展廳",
    journeyTitle: "一個場景的誕生",
    journeySub: "從預約到展出，一站完成。",
    journey: [
      { title: "挑選", desc: "選擇體驗與時段，每人各自預約。" },
      { title: "染色", desc: "用兩個小時，跟著場景手冊慢慢染色。" },
      { title: "收藏", desc: "照片與誕生證明會收進我的工作室。" },
      { title: "展出", desc: "只有你同意的場景，才會掛上展廳。" },
    ],
    ritualTitle: "染色體驗",
    ritualDesc: "花、葉、藍染四選一，用兩個小時慢慢染色。",
    scenesTitle: "場景",
    scenesDesc: "只展出作者同意公開的作品。",
    colorsTitle: "自然圖鑑",
    colorsDesc: "把蘊含色彩的濟州自然收集成卡片。",
    storyTitle: "品牌故事",
    storyDesc: "新作品與季節消息",
    labTitle: "柿染研究筆記",
    labDesc: "記錄只用柿子、陽光、風與水完成的濟州傳統染色。",
    more: "查看更多",
    perPerson: "每人",
    book: "預約",
    rituals: {
      "plant-flower": "花卉染",
      "plant-green": "葉染",
      "blue-landscape": "藍染 · 藍色風景",
      "blue-tiedye": "藍染 · 紮染",
    },
  },
};
