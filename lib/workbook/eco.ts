/*
 * 장면집(워크북) ECO 판의 쪽과 입력 항목.
 * 항목을 더하거나 빼거나 자리를 옮길 때는 이 파일만 고치면 돼요.
 *
 * 좌표는 모두 처음 받은 쪽 이미지(1414×2000, 바인딩 있음) 위의 픽셀이에요. 화면 크기에 맞춰 비율대로 줄어들어요.
 * 화면에는 바인딩을 걷어내고 내용을 가운데로 옮긴 이미지를 써서, 칸도 pageShift만큼 함께 옮겨요.
 */

export const PAGE_W = 1414;
export const PAGE_H = 2000;

export type Answer = string | string[];
export type Answers = Record<string, Answer>;

type Base = {
  key: string;
  label: string;
  /** 이 조건이 맞을 때만 보여요. 조건이 풀리면 적었던 값도 지워요 */
  when?: (a: Answers) => boolean;
};

export type TextField = Base & {
  type: "text" | "area";
  /** [왼쪽, 위, 너비, 높이] */
  box: [number, number, number, number];
  size: number;
  maxLength: number;
  align?: "center";
  digits?: boolean;
  placeholder?: string;
  /** 아직 손대지 않은 칸이면 다른 칸의 값을 보여줘요 */
  mirror?: { key: string; prefix?: string };
  /** 적기 시작하면 함께 체크할 선택지 */
  checks?: { key: string; value: string };
  /** 이미지에 없는 칸이라 이름과 밑줄을 직접 그려요 */
  drawn?: boolean;
};

export type ChoiceField = Base & {
  type: "choice";
  multi?: boolean;
  /** 다른 것과 함께 고를 수 없는 선택지(없어요 등) */
  alone?: string;
  /** 네모 한 변 */
  box: number;
  /** [이름, 네모 왼쪽, 네모 위, 누르는 너비] */
  options: [string, number, number, number][];
  /** 네모 아래위 옆으로 누를 수 있는 여유. 기본은 위아래 7 */
  hit?: { top: number; left: number; height: number };
  /** 이미지에 없는 항목이라 네모와 글자를 직접 그려요 */
  drawn?: boolean;
  /** 직접 그리는 항목의 작은 안내 [글, 왼쪽, 위, 너비] */
  note?: [string, number, number, number];
};

export type ScaleField = Base & {
  type: "scale";
  low: string;
  high: string;
  y: number;
  x0: number;
  x1: number;
};

export type Field = TextField | ChoiceField | ScaleField;

export type WorkbookPage = {
  id: string;
  /** 이미지 아래에 찍힌 쪽 번호 */
  no: number | null;
  title: string;
  /** 화면 낭독기용 설명 */
  alt: string;
  fields: Field[];
};

/** 바인딩을 걷어내며 내용을 옮긴 거리. 홀수 쪽은 바인딩이 오른쪽, 짝수 쪽은 왼쪽에 있었어요 */
export const pageShift = (p: WorkbookPage) => (p.no === null ? 0 : p.no % 2 ? 84 : -84);

/** 본문 쪽 이미지. 제목은 베이지, 에코 판의 포인트 색은 초록이에요 */
const PAGE_DIR = "eco-emboss-beige";
/** 앞뒤 표지 이미지 */
const COVER = "cover-white-sage";
export const pageImage = (p: WorkbookPage) => `/workbook/${p.no === null ? COVER : PAGE_DIR}/${p.id}.jpg`;

const has = (a: Answers, key: string, value: string) => {
  const v = a[key];
  return Array.isArray(v) ? v.includes(value) : v === value;
};

const UNDER_14 = "만 14세 미만이에요 · 보호자가 함께 동의해요";
const isTeen = (a: Answers) => has(a, "age", "10대");
const isUnder14 = (a: Answers) => isTeen(a) && has(a, "minor", UNDER_14);
/** 알레르기·피부처럼 건강에 관한 답이 하나라도 있는지 */
const hasHealthInfo = (a: Answers) => Array.isArray(a.care) && a.care.some((v) => v !== "없어요");

/** 05쪽과 15쪽이 같은 세 문항을 써요 */
function moodScales(prefix: "before" | "after", x0: number, x1: number, ys: [number, number, number]): ScaleField[] {
  const q = [
    ["mood", "지금 기분은 어떤가요?", "무거워요", "가벼워요"],
    ["ease", "지금 몸과 마음은 얼마나 편안한가요?", "긴장돼요", "편안해요"],
    ["stress", "지금 스트레스는 어느 정도인가요?", "전혀 없어요", "아주 커요"],
  ];
  return q.map(([k, label, low, high], i) => ({
    type: "scale",
    key: `${prefix}_${k}`,
    label,
    low,
    high,
    x0,
    x1,
    y: ys[i],
  }));
}

export const PAGES: WorkbookPage[] = [
  { id: "cover", no: null, title: "표지", alt: "SCENE BOOK, ECO RITUAL 표지", fields: [] },
  {
    id: "p01",
    no: 1,
    title: "나의 장면집",
    alt: "당신의 장면이 담기는 책. 이 책은 아직 비어 있습니다. 오늘, 당신의 장면으로 채워집니다.",
    fields: [
      { type: "text", key: "date_y", label: "연도 뒤 두 자리", box: [510, 322, 100, 60], size: 50, maxLength: 2, digits: true, align: "center" },
      { type: "text", key: "date_m", label: "월", box: [640, 322, 96, 60], size: 50, maxLength: 2, digits: true, align: "center" },
      { type: "text", key: "date_d", label: "일", box: [764, 322, 96, 60], size: 50, maxLength: 2, digits: true, align: "center" },
      { type: "text", key: "name", label: "장면집 주인의 이름", box: [224, 1696, 402, 72], size: 50, maxLength: 20, align: "center" },
    ],
  },
  { id: "p02", no: 2, title: "A DAY OF RITUAL", alt: "01 A DAY OF RITUAL. 장면집, 선생님, 영상 세 가지가 함께 오늘을 이끕니다.", fields: [] },
  { id: "p03", no: 3, title: "SPACE", alt: "02 SPACE. 오늘 장면의 배경이 되는 공간 지도. 1 철문, 2 개수대, 3 출입문.", fields: [] },
  { id: "p04", no: 4, title: "OBJECT", alt: "03 OBJECT. 작은 장면, 실크 장면, 큰 장면, 입는 장면 안내.", fields: [] },
  {
    id: "p05",
    no: 5,
    title: "CHECK IN",
    alt: "04 CHECK IN. 오늘의 자리를 확인합니다.",
    fields: [
      { type: "text", key: "booker", label: "예약하신 분의 이름", box: [116, 700, 320, 60], size: 34, maxLength: 20, placeholder: "이름" },
      { type: "text", key: "my_name", label: "나의 이름", box: [472, 700, 326, 60], size: 34, maxLength: 20, placeholder: "이름", mirror: { key: "name" } },
      { type: "text", key: "phone4", label: "휴대폰 끝 4자리", box: [840, 700, 286, 60], size: 34, maxLength: 4, digits: true, placeholder: "0000" },
      {
        type: "choice", key: "ritual", label: "오늘의 리추얼", box: 30,
        options: [
          ["ECO · FLOWER", 480, 796, 330], ["ECO · LEAF", 821, 796, 310],
          ["INDIGO · SCENE", 480, 840, 330], ["INDIGO · WAVE", 821, 840, 310],
          ["PRIVATE", 480, 883, 330], ["SCENE OF ME", 821, 883, 310],
        ],
      },
      {
        type: "choice", key: "people", label: "함께 오신 인원", box: 30,
        options: [["1명", 480, 949, 120], ["2명", 613, 949, 114], ["3명", 740, 949, 112], ["4명 이상", 863, 949, 200]],
      },
      {
        type: "choice", key: "object", label: "오브제", box: 30,
        options: [
          ["작은 장면", 480, 1025, 165], ["실크 장면", 656, 1025, 152], ["큰 장면", 820, 1025, 146], ["입는 장면", 978, 1025, 156],
          ["아직 못 정했어요", 480, 1069, 260],
        ],
      },
      {
        type: "choice", key: "from", label: "어디에서 오셨나요", box: 30,
        options: [["제주", 480, 1147, 125], ["국내 다른 지역", 619, 1147, 230], ["해외", 864, 1147, 92]],
      },
      { type: "text", key: "from_abroad", label: "해외 어느 곳", box: [957, 1134, 156, 40], size: 28, maxLength: 20, checks: { key: "from", value: "해외" } },
      {
        type: "choice", key: "age", label: "연령대", box: 30,
        options: [
          ["10대", 480, 1224, 124], ["20대", 615, 1224, 128], ["30대", 754, 1224, 130], ["40대", 896, 1224, 128], ["50대", 1036, 1224, 104],
          ["60대 이상", 480, 1269, 200],
        ],
      },
      {
        type: "choice", key: "with", label: "누구와 함께인가요", box: 30,
        options: [["혼자", 480, 1347, 124], ["연인 · 배우자", 615, 1347, 200], ["가족", 830, 1347, 130], ["친구", 973, 1347, 130], ["동료 · 단체", 480, 1391, 200]],
      },
      {
        type: "choice", key: "photo", label: "사진", box: 30,
        options: [["얼굴이 보여도 좋아요", 480, 1469, 325], ["얼굴은 보이지 않게", 821, 1469, 300], ["촬영은 원하지 않아요", 480, 1513, 325]],
      },
      {
        type: "choice", key: "record", label: "작품의 기록", box: 30,
        options: [["확인했어요", 480, 1611, 230], ["제 작품은 싣지 말아 주세요", 754, 1611, 340]],
      },
      { type: "choice", key: "privacy", label: "개인정보", box: 30, options: [["동의해요", 480, 1728, 230]] },
      // ↓ 이미지에 없던 칸. 10대를 고르면 표 아래 빈자리에 나와요
      {
        type: "choice", key: "minor", label: "10대 손님 확인", box: 28, drawn: true, when: isTeen,
        options: [["만 14세 이상이에요", 105, 1814, 270], [UNDER_14, 392, 1814, 560]],
      },
      { type: "text", key: "guardian", label: "보호자 이름", box: [250, 1858, 230, 42], size: 28, maxLength: 20, drawn: true, when: isUnder14 },
      { type: "text", key: "guardian_relation", label: "손님과의 관계", box: [690, 1858, 200, 42], size: 28, maxLength: 12, drawn: true, when: isUnder14 },
    ],
  },
  {
    id: "p06",
    no: 6,
    title: "ABOUT ME",
    alt: "05 ABOUT ME. 지금의 나를 남깁니다. 끝나고, 같은 질문을 한번 더 만납니다.",
    fields: [
      ...moodScales("before", 628, 1291, [605, 820, 1042]),
      { type: "choice", key: "condition", label: "오늘 컨디션", box: 30, options: [["좋아요", 670, 1247, 140], ["보통이에요", 824, 1247, 185], ["조금 피곤해요", 1024, 1247, 240]] },
      {
        type: "choice", key: "care", label: "알려 주실 것", box: 30, multi: true, alone: "없어요",
        options: [
          ["없어요", 670, 1332, 220], ["식물 · 꽃가루 알레르기", 914, 1332, 330],
          ["피부가 민감해요", 670, 1380, 230], ["음식 알레르기", 914, 1380, 300],
          ["기타", 670, 1430, 96],
        ],
      },
      { type: "text", key: "care_etc", label: "기타로 알려 주실 것", box: [767, 1412, 300, 42], size: 28, maxLength: 30, checks: { key: "care", value: "기타" } },
      {
        type: "choice", key: "purpose", label: "무엇을 위해 오셨나요", box: 30, multi: true,
        options: [
          ["쉬고 싶어서", 670, 1524, 220], ["만들고 싶어서", 914, 1524, 215], ["새로운 경험", 1146, 1524, 185],
          ["기념하고 싶은 날", 670, 1571, 230], ["선물", 914, 1571, 200],
          ["제주를 다르게 만나보려고", 670, 1621, 340],
        ],
      },
      {
        type: "choice", key: "known", label: "어떻게 알게 되셨나요", box: 30,
        options: [
          ["인스타그램", 670, 1716, 220], ["네이버", 914, 1716, 215], ["지인 소개", 1146, 1716, 185],
          ["지나가다가", 670, 1764, 220], ["기타", 914, 1764, 96],
        ],
      },
      { type: "text", key: "known_etc", label: "기타로 알게 된 곳", box: [1012, 1746, 300, 42], size: 28, maxLength: 30, checks: { key: "known", value: "기타" } },
      // ↓ 이미지에 없던 칸. '없어요' 말고 다른 것을 고르면 표 아래에 나와요
      {
        type: "choice", key: "health_consent", label: "건강 정보 동의", box: 28, drawn: true, when: hasHealthInfo,
        options: [["알레르기·피부 정보를 쓰는 데 동의해요", 300, 1842, 620]],
        note: ["건강에 관한 민감정보예요. 오늘의 안전한 진행에만 쓰고 3년 동안 보관해요. 동의하지 않으셔도 참여할 수 있어요. 그땐 위 칸을 비우고 선생님께 말로 알려 주세요.", 344, 1880, 950],
      },
    ],
  },
  { id: "p07", no: 7, title: "TODAY'S NATURE", alt: "06 TODAY'S NATURE. 유칼립투스는 브라운과 카키, 만수국 아재비는 노랑으로 물듭니다.", fields: [] },
  // 08쪽은 아직 받지 못해서 비워 뒀어요
  { id: "p09", no: 9, title: "HOLD THE SCENE · 돌돌 말기", alt: "08 HOLD THE SCENE. 1 돌돌 말기. 짝꿍은 천과 비닐 모서리를 함께 잡고 바깥으로 당기고, 나는 봉을 안으로 돌돌 말아요.", fields: [] },
  { id: "p10", no: 10, title: "HOLD THE SCENE · 꽁꽁 감기", alt: "2 꽁꽁 감기. 짝꿍은 붕대를 팽팽하게 당기고, 나는 반대로 당기며 봉을 돌돌 말아요.", fields: [] },
  { id: "p11", no: 11, title: "SCENE TIME", alt: "09 SCENE TIME. 자연이 물드는 동안 쉬어 갈 시간. 나만의 풍경창과 JEJU PLATE 안내.", fields: [] },
  {
    id: "p12",
    no: 12,
    title: "JEJU PLATE",
    alt: "JEJU PLATE. 차와 파운드 케이크, 엽서를 고릅니다. 1인 1플레이트, 1인 1창으로 제공됩니다.",
    fields: [
      { type: "choice", key: "tea_temp", label: "차 온도", box: 32, options: [["HOT", 660, 1190, 130], ["ICE", 812, 1190, 100]] },
      {
        type: "choice", key: "tea", label: "차", box: 40,
        options: [
          ["팬지 프룻티", 364, 1282, 400], ["히비스커스 프룻티", 907, 1287, 380],
          ["메리골드 프룻티", 364, 1345, 400], ["맨드라미 프룻티", 907, 1345, 380],
          ["규래차 (Tangerine)", 364, 1407, 400],
        ],
      },
      { type: "choice", key: "cake", label: "파운드 케이크", box: 40, options: [["말차", 365, 1608, 300], ["당근", 908, 1608, 300]] },
      { type: "choice", key: "postcard", label: "엽서", box: 40, options: [["YES", 365, 1802, 300], ["NO", 908, 1802, 300]] },
    ],
  },
  {
    id: "p13",
    no: 13,
    title: "BIRTH RECORD",
    alt: "10 BIRTH RECORD 탄생 증명서. 태어난 곳은 제주 애월 금성리, 씬오브제주. 초판 1쇄, 세상에 단 한 점.",
    fields: [
      { type: "text", key: "scene_name", label: "장면의 이름", box: [216, 800, 908, 52], size: 38, maxLength: 40 },
      { type: "text", key: "author", label: "지은이", box: [216, 952, 908, 52], size: 38, maxLength: 40, mirror: { key: "name" } },
      { type: "text", key: "birth_y", label: "태어난 해", box: [212, 1114, 114, 52], size: 38, maxLength: 4, digits: true, align: "center", mirror: { key: "date_y", prefix: "20" } },
      { type: "text", key: "birth_m", label: "태어난 달", box: [370, 1114, 70, 52], size: 38, maxLength: 2, digits: true, align: "center", mirror: { key: "date_m" } },
      { type: "text", key: "birth_d", label: "태어난 날", box: [494, 1114, 70, 52], size: 38, maxLength: 2, digits: true, align: "center", mirror: { key: "date_d" } },
      { type: "text", key: "nature", label: "함께 쓴 자연", box: [216, 1430, 908, 52], size: 38, maxLength: 40 },
      { type: "text", key: "sentence", label: "이 장면의 한 문장", box: [216, 1594, 908, 52], size: 38, maxLength: 50 },
    ],
  },
  {
    id: "p14",
    no: 14,
    title: "TAKE IT HOME",
    alt: "11 TAKE IT HOME. 작품을 데려가는 방법을 하나 고릅니다.",
    fields: [
      // 카드 전체를 눌러도 체크돼요
      { type: "choice", key: "take", label: "작품을 데려가는 방법", box: 40, hit: { left: 72, top: 143, height: 321 }, options: [["지금 품에 안고 (FREE)", 377, 924, 942]] },
      { type: "choice", key: "take", label: "작품을 데려가는 방법", box: 40, hit: { left: 72, top: 136, height: 321 }, options: [["다음 날 픽업 (+15,000원)", 377, 1257, 942]] },
      { type: "choice", key: "take", label: "작품을 데려가는 방법", box: 40, hit: { left: 494, top: 141, height: 318 }, options: [["집에서 받기 (+20,000원)", 799, 1601, 520]] },
    ],
  },
  {
    id: "p15",
    no: 15,
    title: "AFTER ME",
    alt: "12 AFTER ME. 지금의 나를 확인합니다. 처음의 질문을 한번 더 만납니다.",
    fields: [
      ...moodScales("after", 425, 1096, [752, 970, 1194]),
      {
        type: "choice", key: "changed", label: "무엇이 달라졌나요", box: 30, multi: true, alone: "잘 모르겠어요",
        options: [
          ["마음이 가벼워졌어요", 474, 1382, 310], ["몸의 긴장이 풀렸어요", 807, 1382, 330],
          ["생각이 정리됐어요", 474, 1431, 310], ["일상에서 잠시 벗어났어요", 807, 1431, 330],
          ["시간 가는 줄 몰랐어요", 474, 1481, 310], ["제주가 더 가깝게 느껴져요", 807, 1481, 330],
          ["나를 위한 시간이었어요", 474, 1532, 310], ["잘 모르겠어요", 807, 1530, 330],
        ],
      },
      { type: "area", key: "first_thought", label: "천을 펼친 순간, 처음 든 생각", box: [126, 1684, 1016, 134], size: 34, maxLength: 90, placeholder: "여기에 적어 주세요" },
    ],
  },
  { id: "p16", no: 16, title: "TAKE CARE", alt: "13 TAKE CARE. 30도 이하 찬물에 중성세제로 단독 손세탁, 그늘에서 말리고 보관. 표백제, 건조기, 고온 다림질은 쓰지 않습니다.", fields: [] },
  { id: "back", no: null, title: "뒤표지", alt: "뒤표지", fields: [] },
];

/** 조건이 풀린 칸과 체크를 푼 '해외·기타'의 글은 남기지 않아요. 보호자 이름처럼 조건이 이어질 수 있어 앞에서부터 차례로 봐요 */
export function dropHidden(a: Answers): Answers {
  const next = { ...a };
  for (const f of PAGES.flatMap((p) => p.fields)) {
    const unchecked = f.type === "text" && f.checks && !has(next, f.checks.key, f.checks.value);
    if (unchecked || (f.when && !f.when(next))) delete next[f.key];
  }
  return next;
}

/** 칸에 보이는 값. 손대지 않은 칸은 mirror로 이어진 칸의 값을 보여줘요 */
export function textValue(f: TextField, a: Answers): string {
  const own = a[f.key];
  if (typeof own === "string") return own;
  const from = f.mirror && a[f.mirror.key];
  return typeof from === "string" && from ? (f.mirror?.prefix ?? "") + from : "";
}

/** 다 쓴 뒤 꼭 확인해야 하는 동의. 빠진 것만 돌려줘요 */
export function missingConsents(a: Answers): { page: string; text: string }[] {
  const out: { page: string; text: string }[] = [];
  if (!a.privacy) out.push({ page: "p05", text: "개인정보 동의" });
  if (isTeen(a) && !a.minor) out.push({ page: "p05", text: "10대 손님 나이 확인" });
  if (isUnder14(a) && !(a.guardian as string | undefined)?.trim()) out.push({ page: "p05", text: "보호자 이름" });
  if (hasHealthInfo(a) && !a.health_consent) out.push({ page: "p06", text: "알레르기·피부 정보 동의" });
  return out;
}

/** 예약에서 미리 들어올 값의 예시. 2단계에서 실제 예약 정보로 바꿔요 */
export const SAMPLE_BOOKING: Answers = {
  date_y: "27",
  date_m: "01",
  date_d: "08",
  booker: "김○○",
  phone4: "1234",
  ritual: "ECO · FLOWER",
  people: "2명",
};

export const SAMPLE_FULL: Answers = {
  ...SAMPLE_BOOKING,
  name: "이○○",
  object: "실크 장면",
  from: "국내 다른 지역",
  age: "30대",
  with: "친구",
  photo: "얼굴은 보이지 않게",
  record: "확인했어요",
  privacy: "동의해요",
  before_mood: "4",
  before_ease: "3",
  before_stress: "7",
  condition: "조금 피곤해요",
  care: ["식물 · 꽃가루 알레르기"],
  health_consent: "알레르기·피부 정보를 쓰는 데 동의해요",
  purpose: ["쉬고 싶어서", "제주를 다르게 만나보려고"],
  known: "인스타그램",
  tea_temp: "HOT",
  tea: "메리골드 프룻티",
  cake: "당근",
  postcard: "YES",
  scene_name: "바람이 쉬어 간 자리",
  nature: "유칼립투스, 만수국 아재비",
  sentence: "천천히 물들어도 괜찮은 하루",
  take: "다음 날 픽업 (+15,000원)",
  after_mood: "9",
  after_ease: "8",
  after_stress: "2",
  changed: ["마음이 가벼워졌어요", "시간 가는 줄 몰랐어요"],
  first_thought: "잎맥이 이렇게 또렷할 줄 몰랐어요. 오늘 걸은 길이 천 위에 그대로 남은 것 같아요.",
};
