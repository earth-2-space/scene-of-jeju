// 12/9 시연용 예시 데이터(/demo). 서버·DB 없이 이 파일만 읽어요.
// 실제 손님 이름·답변은 쓰지 않고, 이름은 모두 지어낸 마스킹 예시예요.
// 사진(public/demo/): colors/ = 지금 홈페이지 COLORS 탭 타일, photos/ = 인스타그램 공개 게시물(얼굴 없는 것만).
// 사진이 없는 자리는 색 면(swatch)으로 채워 둬요.

import { PRICE, RITUAL_FAMILIES, getRitual } from "@/lib/rituals";

const PHOTO = {
  studio: "/demo/photos/studio.jpg",
  leafSet: "/demo/photos/leaf-set.jpg",
  flowerShirt: "/demo/photos/flower-drawing-shirt.jpg",
  drawingPants: "/demo/photos/drawing-pants.jpg",
  leafFabric: "/demo/photos/orange-leaf-fabric.jpg",
  indigo: "/demo/colors/005-indigo.jpg",
  persimmon: "/demo/colors/006-persimmon.jpg",
  // 드라이브 '2. archive' (아카이브 시안·사진). 누끼는 ARCHIVE 시안에서 잘라냈어요
  mannequinLeaf: "/demo/archive/mannequin-leaf.jpg",
  wallFabric: "/demo/archive/wall-fabric.jpg",
  windowPlant: "/demo/archive/window-plant.jpg",
  display: "/demo/archive/display.jpg",
  shelf: "/demo/archive/shelf.jpg",
  rackWindow: "/demo/archive/rack.jpg",
  shirt: "/demo/archive/shirt.jpg",
  smockTop: "/demo/archive/smock-top.jpg",
  bag: "/demo/archive/bag.jpg",
  scarf: "/demo/archive/scarf.jpg",
} as const;

/** 홈 대표 사진: 금성리 스튜디오 */
export const HERO_PHOTO = PHOTO.studio;
/** 마음 체크 중간("리추얼을 하고 있어요") 사진 */
export const DYEING_PHOTO = PHOTO.wallFabric;
export const LAB_PHOTO = PHOTO.persimmon;
export const CONTACT_PHOTO = PHOTO.shelf;

/** 홈 "한 장면이 태어나기까지": 고르기 · 물들이기 · 받기 · 걸기 (문구는 i18n.ts의 journey) */
export const JOURNEY = [
  { href: "/demo/ritual", photo: PHOTO.rackWindow },
  { href: "/demo/me", photo: PHOTO.wallFabric },
  { href: "/demo/me", photo: PHOTO.leafSet },
  { href: "/demo/scenes", photo: PHOTO.display },
] as const;

/** 아카이브 시안(achive_2)의 대표님 문구. 전시실 소개에 써요 */
export const SCENES_COPY = {
  title: "세상에 '단 하나뿐인' 존재들",
  lines: ["서로 다른 제주의 색과 풍경을 품은 세상에 '단 하나뿐인' 존재들.", "저마다의 이야기를 마주하며 마음이 머무는 대로 천천히 둘러보세요."],
};

// ── 리추얼 ────────────────────────────────────────────────────────────────

/** 상품 이름·가격은 lib/rituals.ts(네이버 기준)를 그대로 써요. 소개 문장은 지금 홈페이지 RITUAL 탭 문구예요. */
export const DEMO_RITUALS = [
  {
    id: "plant-flower",
    summary: "아름답고 다채로운 컬러의 꽃들을 직접 만지고 배치하여 염색하는 꽃 클래스",
    swatch: ["#e9a23b", "#c0533a"],
    photo: PHOTO.flowerShirt,
  },
  {
    id: "plant-green",
    summary: "씬오브제주 정원에서 가꿔 온 제주의 자연을 직접 채취해 염색해 보는 나뭇잎 클래스",
    swatch: ["#7d8a4f", "#4f5a33"],
    photo: PHOTO.mannequinLeaf,
  },
  {
    id: "blue-landscape",
    summary: "제주의 아이콘을 배치하고 직접 드로잉해 옷 위에 나만의 제주 풍경을 그려요",
    swatch: ["#2f4a73", "#9fb3cc"],
    photo: PHOTO.drawingPants,
  },
  {
    id: "blue-tiedye",
    summary: "자연염색계의 여왕이라 불리는 쪽으로 시원한 푸른색을 다양한 기법으로 물들여요",
    swatch: ["#3d5f8a", "#cdd8e4"],
    photo: PHOTO.smockTop,
  },
] as const;

export type DemoRitualId = (typeof DEMO_RITUALS)[number]["id"];

export function ritualName(id: string) {
  const r = getRitual(id);
  return r ? `${RITUAL_FAMILIES[r.family].full} · ${r.name}` : "리추얼";
}

/** 자사몰 가격은 아직 정해지지 않아 네이버 가격을 예시로 보여 줘요 */
export const DEMO_PRICE = PRICE.naver;
/** 페이팔 화면용 예시 달러 가격(환율·가격 정책 정해지면 바꿔요) */
export const DEMO_PRICE_USD = 38;

// ── 회차(1인 1예약 · 정원 4명) ─────────────────────────────────────────────

export const CAPACITY = 4;

export type DemoSlot = { id: string; date: string; day: string; time: string; booked: number };

/** 12/4부터 금·토·일·월 영업(v2 보고서 가정). 남은 자리는 예시 숫자예요. */
export const DEMO_SLOTS: DemoSlot[] = [
  { id: "1211-10", date: "12월 11일", day: "금", time: "10:00", booked: 1 },
  { id: "1211-14", date: "12월 11일", day: "금", time: "14:00", booked: 4 },
  { id: "1212-10", date: "12월 12일", day: "토", time: "10:00", booked: 3 },
  { id: "1212-14", date: "12월 12일", day: "토", time: "14:00", booked: 2 },
  { id: "1213-10", date: "12월 13일", day: "일", time: "10:00", booked: 0 },
  { id: "1213-14", date: "12월 13일", day: "일", time: "14:00", booked: 4 },
  { id: "1214-10", date: "12월 14일", day: "월", time: "10:00", booked: 2 },
  { id: "1214-14", date: "12월 14일", day: "월", time: "14:00", booked: 1 },
];

// ── 데모 손님과 지난 방문 ─────────────────────────────────────────────────

export const DEMO_USER_NAME = "윤슬";

export type Mood = { mood: number; ease: number; stress: number };

/** 데모 손님이 지난번에 다녀간 기록. 장면집(워크북)·사진·탄생기록서가 이 한 번호에 모여요. */
export const PAST_VISIT = {
  no: "S-261128-003",
  date: "2026.11.28",
  ritualId: "plant-green",
  item: "어스팬츠",
  fabric: "면",
  mordant: "철 선매염",
  weather: "맑다가 오후에 바람이 셈",
  nature: ["w-eucalyptus", "w-marigold-wild", "w-cosmos"],
  sceneName: "바람이 지나간 자리",
  line: "잎을 놓는 동안 아무 생각도 하지 않았다.",
  words: ["바람", "초록", "쉼"],
  before: { mood: 4, ease: 3, stress: 7 } satisfies Mood,
  after: { mood: 8, ease: 8, stress: 3 } satisfies Mood,
  /** 대표 사진(펼친 순간)과 장면집 08 "나의 장면" 스케치 */
  photo: PHOTO.leafSet,
  sketch: PHOTO.drawingPants,
  /** 선생님이 고른 사진. 사진이 없는 칸은 색 면으로 둬요 */
  photos: [PHOTO.leafSet, PHOTO.drawingPants, PHOTO.leafFabric, PHOTO.wallFabric, PHOTO.windowPlant, PHOTO.flowerShirt] as (string | undefined)[],
};

// ── SCENES 온라인 전시실 ──────────────────────────────────────────────────

export type DemoComment = { author: string; text: string };

export type DemoScene = {
  id: string;
  no: string;
  author: string;
  date: string;
  ritualId: string;
  item: string;
  fabric: string;
  mordant: string;
  weather: string;
  nature: string[];
  title: string;
  line: string;
  swatch: [string, string];
  photo?: string;
  /** 종이 바탕 누끼라 잘리지 않게(contain) 보여 줘요 */
  cutout?: boolean;
  likes: number;
  comments: DemoComment[];
  /** 데모 손님 자신의 작품: 공개 승인 뒤에만 목록에 보여요 */
  mine?: boolean;
  pick?: boolean;
};

export const DEMO_SCENES: DemoScene[] = [
  {
    id: "s-261128-003",
    no: PAST_VISIT.no,
    author: "윤*",
    date: PAST_VISIT.date,
    ritualId: PAST_VISIT.ritualId,
    item: PAST_VISIT.item,
    fabric: PAST_VISIT.fabric,
    mordant: PAST_VISIT.mordant,
    weather: PAST_VISIT.weather,
    nature: PAST_VISIT.nature,
    title: PAST_VISIT.sceneName,
    line: PAST_VISIT.line,
    swatch: ["#7d8a4f", "#d9c9a3"],
    photo: PAST_VISIT.photo,
    likes: 0,
    comments: [],
    mine: true,
  },
  {
    id: "s-261122-001",
    no: "S-261122-001",
    author: "하*",
    date: "2026.11.22",
    ritualId: "blue-landscape",
    item: "반팔 셔츠",
    fabric: "면",
    mordant: "—",
    weather: "흐리고 바다가 잔잔함",
    nature: ["d-indigo"],
    title: "애월의 오후",
    line: "연둣빛이 파랑으로 바뀌는 걸 처음 봤다.",
    swatch: ["#2f4a73", "#b9c8da"],
    photo: PHOTO.shirt,
    cutout: true,
    likes: 24,
    comments: [
      { author: "M*i", text: "색이 정말 바다 같아요." },
      { author: "소*", text: "저도 다음엔 블루 리추얼 해 보고 싶어요!" },
    ],
  },
  {
    id: "s-261121-002",
    no: "S-261121-002",
    author: "M*i",
    date: "2026.11.21",
    ritualId: "plant-flower",
    item: "반팔 셔츠",
    fabric: "면",
    mordant: "명반 후매염",
    weather: "맑음",
    nature: ["d-marigold", "w-cosmos"],
    title: "金色的午後",
    line: "花瓣的顏色比想像中更溫柔。",
    swatch: ["#e9a23b", "#f3dcae"],
    photo: PHOTO.flowerShirt,
    likes: 17,
    comments: [{ author: "하*", text: "노란색이 따뜻해요." }],
    pick: true,
  },
  {
    id: "s-261116-001",
    no: "S-261116-001",
    author: "J*n",
    date: "2026.11.16",
    ritualId: "plant-green",
    item: "원단 한 폭",
    fabric: "면",
    mordant: "철 선매염",
    weather: "비 온 뒤 갬",
    nature: ["w-mugwort", "w-eucalyptus"],
    title: "비 온 뒤 정원",
    line: "Every leaf left its own shadow.",
    swatch: ["#5d6a3d", "#cfc6ad"],
    photo: PHOTO.leafFabric,
    likes: 11,
    comments: [],
  },
  {
    id: "s-261115-003",
    no: "S-261115-003",
    author: "소*",
    date: "2026.11.15",
    ritualId: "blue-tiedye",
    item: "숄더백",
    fabric: "면",
    mordant: "—",
    weather: "바람이 많이 붊",
    nature: ["d-indigo"],
    title: "파도 셋",
    line: "묶은 자리마다 하얀 파도가 생겼다.",
    swatch: ["#3d5f8a", "#e4eaf1"],
    photo: PHOTO.bag,
    cutout: true,
    likes: 9,
    comments: [],
  },
  {
    id: "s-261109-002",
    no: "S-261109-002",
    author: "T*a",
    date: "2026.11.09",
    ritualId: "plant-green",
    item: "스카프",
    fabric: "면",
    mordant: "철 후매염",
    weather: "맑고 따뜻함",
    nature: ["w-citrus", "w-mugwort"],
    title: "葉の手紙",
    line: "葉っぱの形が、そのまま手紙になった。",
    swatch: ["#8a6a55", "#e8e0d3"],
    photo: PHOTO.scarf,
    cutout: true,
    likes: 14,
    comments: [],
  },
];

export function getScene(id: string) {
  return DEMO_SCENES.find((s) => s.id === id);
}

// ── COLORS · 자연도감 ─────────────────────────────────────────────────────

export type Sensitivity = { sun: number; laundry: number; ph: number }; // 1~3

export type DemoCard = {
  id: string;
  kind: "dye" | "wild";
  no: string;
  nameKo: string;
  nameEn: string;
  swatch: [string, string];
  /** 카드 앞면: 지금 홈페이지 COLORS 탭 타일(번호·이름이 이미 새겨져 있어요) */
  image?: string;
  /** 카드 뒷면 원본: 드라이브 '원료카드' 이미지(받은 것만) */
  cardImage?: string;
  keywords?: string;
  desc?: string;
  /** 원료카드의 영어 두 줄 */
  en?: [string, string];
  sensitivity?: Sensitivity;
  /** 원료카드 민감도 아래 한 줄 */
  care?: string;
};

const tile = (file: string) => `/demo/colors/${file}.jpg`;

/**
 * 염료(dye): 지금 홈페이지 COLORS 탭의 14가지 자연 재료(번호 001~014).
 * 들풀(wild): 손님이 수업이나 산책에서 새로 만나는 제주의 풀·잎(잡초탐험대). 탄생기록서의 "그날의 자연"과 이어져요.
 * 카드 모양은 시안 피드백 뒤에 정해요. 지금은 자리만 잡아 둬요.
 */
export const DEMO_CARDS: DemoCard[] = [
  { id: "d-sappanwood", kind: "dye", no: "001", nameKo: "소목", nameEn: "Sappanwood", swatch: ["#a8323e", "#d98a8f"], image: tile("001-sappanwood") },
  { id: "d-gardenia", kind: "dye", no: "002", nameKo: "치자", nameEn: "Gardenia", swatch: ["#e3b23c", "#f2dc9b"], image: tile("002-gardenia") },
  { id: "d-mignonette", kind: "dye", no: "003", nameKo: "목서초", nameEn: "Mignonette", swatch: ["#c9c46a", "#e6e2b4"], image: tile("003-mignonette") },
  { id: "d-logwood", kind: "dye", no: "004", nameKo: "로그우드", nameEn: "Logwood", swatch: ["#4b3a5c", "#9b88ac"], image: tile("004-logwood") },
  { id: "d-indigo", kind: "dye", no: "005", nameKo: "쪽", nameEn: "Indigo", swatch: ["#2f4a73", "#9fb3cc"], image: tile("005-indigo") },
  {
    id: "d-persimmon",
    kind: "dye",
    no: "006",
    nameKo: "감",
    nameEn: "Persimmon",
    swatch: ["#6b4a33", "#b07a45"],
    image: tile("006-persimmon"),
    keywords: "안정감 · 견고함 · 고요함",
    desc: "햇볕에 구워 단단해진 자연의 갈색",
    en: ["Stability · Solidity · Calmness", "Natural brown, hardened by the sun"],
    sensitivity: { sun: 3, laundry: 2, ph: 1 },
    care: "햇살엔 더 진해지고, 세탁기엔 스크래치 주의",
  },
  { id: "d-madder", kind: "dye", no: "007", nameKo: "꼭두서니", nameEn: "Madder Root", swatch: ["#b4553a", "#e0a58f"], image: tile("007-madder") },
  { id: "d-lac", kind: "dye", no: "008", nameKo: "락", nameEn: "Lac", swatch: ["#9c3b63", "#d796b2"], image: tile("008-lac") },
  { id: "d-onion", kind: "dye", no: "009", nameKo: "양파껍질", nameEn: "Onion Skin", swatch: ["#c98a3a", "#ebcf9c"], image: tile("009-onion") },
  { id: "d-cochineal", kind: "dye", no: "010", nameKo: "코치닐", nameEn: "Cochineal", swatch: ["#c23a5b", "#eda7b7"], image: tile("010-cochineal") },
  {
    id: "d-marigold",
    kind: "dye",
    no: "011",
    nameKo: "메리골드",
    nameEn: "Marigold",
    swatch: ["#e0a020", "#f0c060"],
    image: tile("011-marigold"),
    keywords: "따뜻함 · 평화로움 · 자연스러움",
    desc: "햇살을 머금은 따뜻한 골든 옐로우",
    en: ["Warmth · Peacefulness · Naturalness", "Warm golden yellow with sunshine"],
    care: "빛에 약하니, 직사광선은 피해 주세요.",
  },
  { id: "d-muk", kind: "dye", no: "012", nameKo: "먹", nameEn: "Muk Inkstick", swatch: ["#3a3a3a", "#a5a39d"], image: tile("012-muk") },
  {
    id: "d-camellia",
    kind: "dye",
    no: "013",
    nameKo: "동백",
    nameEn: "Camellia",
    swatch: ["#6f6f7a", "#e3a4ae"],
    image: tile("013-camellia"),
    keywords: "우아함 · 고요함 · 차분함",
    desc: "인디 핑크와 은은한 블루빛이 감도는 그레이 톤",
    en: ["Elegance · Calmness · Calmness", "Indie pink and soft blue-tinged gray tones"],
    care: "빛과 수분에 민감해, 시간이 지날수록 차분하고 은은한 색으로 스며듭니다.",
  },
  { id: "d-jacho", kind: "dye", no: "014", nameKo: "자초", nameEn: "Jacho", swatch: ["#5e3f73", "#b49cc6"], image: tile("014-jacho") },
  { id: "w-eucalyptus", kind: "wild", no: "W-01", nameKo: "유칼립투스", nameEn: "Eucalyptus", swatch: ["#7d8a6a", "#c9ccb6"] },
  { id: "w-marigold-wild", kind: "wild", no: "W-02", nameKo: "만수국아재비", nameEn: "Wild Marigold", swatch: ["#c7a03a", "#e9dba6"] },
  { id: "w-cosmos", kind: "wild", no: "W-03", nameKo: "코스모스", nameEn: "Cosmos", swatch: ["#d07a9a", "#f1cfd9"] },
  { id: "w-mugwort", kind: "wild", no: "W-04", nameKo: "쑥", nameEn: "Mugwort", swatch: ["#6e7a4a", "#c8ccae"] },
  { id: "w-citrus", kind: "wild", no: "W-05", nameKo: "감귤잎", nameEn: "Citrus Leaf", swatch: ["#5f7a3a", "#d3d9a8"] },
  { id: "w-silvergrass", kind: "wild", no: "W-06", nameKo: "억새", nameEn: "Silver Grass", swatch: ["#b9a782", "#e6dcc6"] },
];

export function getCard(id: string) {
  return DEMO_CARDS.find((c) => c.id === id);
}

/** 염색일지 한 줄: 식물 · 계절 · 온도 · 지역 · 매염 · 원단 → 결과 색 */
export type JournalEntry = {
  date: string;
  author: string;
  season: string;
  temp: string;
  region: string;
  mordant: string;
  fabric: string;
  result: string;
  memo: string;
};

export const DEMO_JOURNAL: Record<string, JournalEntry[]> = {
  "w-eucalyptus": [
    { date: "2026.11.28", author: "윤*", season: "늦가을", temp: "14°C", region: "애월 금성리", mordant: "철 선매염", fabric: "면", result: "#6f7a5c", memo: "잎맥까지 선명하게 찍혔어요." },
    { date: "2026.11.16", author: "J*n", season: "늦가을", temp: "12°C", region: "애월 금성리", mordant: "명반 후매염", fabric: "면", result: "#a7ad86", memo: "명반이라 더 밝게 나왔어요." },
  ],
  "d-persimmon": [
    { date: "2026.08.14", author: "씬오브제주", season: "여름", temp: "31°C", region: "애월 금성리", mordant: "—", fabric: "면", result: "#8a5a36", memo: "햇빛 6일째. 처음보다 두 단계 짙어짐." },
  ],
};

// ── STORY 브랜드 이야기 ───────────────────────────────────────────────────

export type DemoStory = {
  id: string;
  category: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
  swatch: [string, string];
  photo?: string;
};

/** 지금 홈페이지 WITH 탭에 있는 실제 작업을 브랜드 레터처럼 다시 묶은 예시예요. 본문은 시안 뒤에 대표님 글로 바꿔요. */
export const DEMO_STORIES: DemoStory[] = [
  {
    id: "stage-lee-hi",
    category: "새 작업",
    title: "무대를 자연의 색으로 물들인 날",
    date: "2026.10.03",
    summary: "단독 콘서트 무대와 포토존, 마이크까지 자연염색 원단으로 꾸몄어요.",
    body: [
      "미술 감독으로 콘서트 무대를 맡았어요. 무대 천, 포토존, 마이크 장식까지 모두 자연염색 원단으로 직접 연출했어요.",
      "제주의 자연을 입은 무대가 조명 아래에서 어떻게 보이는지, 다음 패션쇼 작업에도 이어 가려고 해요.",
    ],
    swatch: ["#3d5f8a", "#e9a23b"],
    photo: PHOTO.display,
  },
  {
    id: "geumseong-tour",
    category: "행사·이벤트",
    title: "금성리 비료창고에서 시작하는 마을 이야기",
    date: "2026.11.10",
    summary: "1974년에 지어진 창고에서 염색하고, 마을을 걷고, 한상을 나눠요.",
    body: [
      "상량문과 문패, 철문이 그대로 남아 있는 금성리 비료창고에서 리추얼을 시작해요.",
      "부녀회와 이장님, 마을 분들과 함께 마을 투어(약 30분)와 금성 한상차림(약 1시간)을 준비했어요.",
    ],
    swatch: ["#b9a782", "#6b4a33"],
    photo: PHOTO.studio,
  },
  {
    id: "winter-indigo",
    category: "제주의 계절",
    title: "겨울 바다를 닮은 쪽빛",
    date: "2026.11.24",
    summary: "제주에서 나고 자란 쪽으로, 연둣빛이 파랑으로 바뀌는 순간을 담아요.",
    body: [
      "공기에 닿는 순간 연둣빛이 파랑으로 변해요. 겨울엔 그 변화가 조금 더 천천히 와요.",
      "쪽빛으로 물든 손님들의 작품은 전시실에서 더 볼 수 있어요.",
    ],
    swatch: ["#2f4a73", "#b9c8da"],
    photo: PHOTO.indigo,
  },
  {
    id: "archive",
    category: "소소한 변화",
    title: "세상에 '단 하나뿐인' 존재들",
    date: "2026.09.30",
    summary: "아카이브 공간을 새로 꾸몄어요. 저마다의 이야기를 마주하며 천천히 둘러보세요.",
    body: [
      "서로 다른 제주의 색과 풍경을 품은, 세상에 '단 하나뿐인' 존재들을 한곳에 모았어요.",
      "옷 · 가방 · 작은 소품까지, 저마다의 이야기를 마주하며 마음이 머무는 대로 천천히 둘러보세요.",
    ],
    swatch: ["#c9b48f", "#e8e3d8"],
    photo: PHOTO.rackWindow,
  },
];

export function getStory(id: string) {
  return DEMO_STORIES.find((s) => s.id === id);
}

// ── LAB · 감염색 연구노트(가상 수치) ──────────────────────────────────────

/** 햇빛에 둔 날(0~14일)마다 잰 명도(L*, 낮을수록 짙음). 모두 가상 수치예요. */
export const LAB_BATCHES = [
  { name: "2026 여름 · 1차", color: "#6b4a33", values: [78, 71, 65, 60, 56, 52, 49, 47, 45, 44, 43, 42, 41, 41, 40] },
  { name: "2026 여름 · 2차", color: "#b07a45", values: [80, 75, 70, 66, 62, 59, 56, 54, 52, 51, 50, 49, 48, 48, 47] },
  { name: "2026 가을 · 1차", color: "#9b8f7e", values: [81, 78, 75, 72, 69, 67, 65, 63, 61, 60, 59, 58, 57, 56, 56] },
];

/**
 * LAB 아래 "다른 연구노트". 대표 노트는 감염색이고, 나머지는 클라이언트 자료에서 근거를 찾은 후보예요.
 * - 웰니스: v2 보고서 "웰니스 측정·연구", 장면집 전·후 기분 문항
 * - 색 변화: 원료카드 민감도(햇빛·세탁·pH), v2 "계절 뒤·3·6개월 색 변화 사진"
 * - 매염 비교: 안내판 "색: 명반·철", 탄생기록 "철 선매염"
 * - 들풀 지도: 자연도감·잡초탐험대, WITH 탭 "자연 오마카세"
 * - 쪽 발효: WITH 탭 "제주에서 나고 자란 쪽만 사용"
 * - 염색 예측: 시연 리스트 "나중에 염색 예측 시뮬레이션"
 */
export type LabNoteStatus = "기록 중" | "준비 중" | "비전";

export type LabNote = {
  id: string;
  title: string;
  summary: string;
  status: LabNoteStatus;
  swatch: string[];
  link?: { href: string; label: string };
};

export const LAB_NOTES: LabNote[] = [
  {
    id: "wellness",
    title: "웰니스 노트",
    summary: "물들기 전과 뒤, 장면집에 남긴 기분 · 편안함 · 스트레스의 변화를 모아요.",
    status: "기록 중",
    swatch: ["#d9d2c4", "#a7ad86", "#767a5f"],
    link: { href: "/demo/wellness", label: "WELLNESS에서 보기" },
  },
  {
    id: "fading",
    title: "색 변화 노트",
    summary: "햇빛 · 세탁 · pH에 따라 시간이 지나며 달라지는 색을, 손님이 보내 준 3·6개월 뒤 사진으로 채워요.",
    status: "준비 중",
    swatch: ["#e0a020", "#d8b46a", "#e6d6b0"],
  },
  {
    id: "mordant",
    title: "매염 비교 노트",
    summary: "같은 잎과 꽃을 명반과 철, 선매염과 후매염으로 물들였을 때의 차이를 나란히 둬요.",
    status: "기록 중",
    swatch: ["#a7ad86", "#6f7a5c", "#3f4634"],
    link: { href: "/demo/colors/w-eucalyptus", label: "유칼립투스 염색일지 보기" },
  },
  {
    id: "wild-map",
    title: "제주 들풀 발색 지도",
    summary: "어느 계절, 어느 마을의 풀이 어떤 색을 내는지 자연도감 기록을 지도로 모아요.",
    status: "기록 중",
    swatch: ["#7d8a6a", "#c7a03a", "#d07a9a"],
    link: { href: "/demo/colors", label: "자연도감 보기" },
  },
  {
    id: "indigo",
    title: "쪽 발효 노트",
    summary: "제주에서 키운 쪽의 발효 온도와 날수에 따라, 연둣빛이 파랑으로 바뀌는 과정을 기록해요.",
    status: "준비 중",
    swatch: ["#9fb3cc", "#3d5f8a", "#2f4a73"],
    link: { href: "/demo/colors/d-indigo", label: "쪽 카드 보기" },
  },
  {
    id: "predict",
    title: "염색 예측",
    summary: "쌓인 기록으로 식물 · 매염 · 원단을 고르면 나올 색을 미리 보여 주는 시뮬레이션이에요.",
    status: "비전",
    swatch: ["#b4465a", "#8a5a36", "#2f4a73"],
  },
];

export const LAB_STEPS = [
  { day: "0일", title: "풋감 따기·찧기", note: "7~8월 풋감을 따서 찧고 즙을 내요." },
  { day: "1일", title: "물들이기", note: "감즙에 원단을 주무르고 짜서 펼쳐요." },
  { day: "2~14일", title: "햇빛·바람·물", note: "말리고 적시기를 되풀이하며 색이 깊어져요." },
  { day: "15일~", title: "기록", note: "날씨·햇빛 시간·명도를 남겨 다음 레시피의 기준으로 써요." },
];
