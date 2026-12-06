import type { Mood } from "./data";

/*
 * 웰니스 기록: 물들이기 전과 끝난 뒤, 같은 세 문항으로 마음을 재요.
 * - 문항과 눈금은 버전으로 고정해요. 바뀌면 전·후 비교가 깨져요(v2 보고서 장면집 05·15번).
 * - 변화는 "마음 지수"(0–100)와 문항별 점수 차이로 보여 줘요.
 *   처음 점수 대비 %(4→8 = +100%)는 처음 점수가 낮을수록 부풀려지고 0점이면 계산이 안 돼서 쓰지 않아요.
 * - "몇 %"는 손님 전체에서 마음 지수가 오른 손님의 비율로 보여 줘요.
 */

export type MoodKey = keyof Mood;

export type MoodScale = {
  key: MoodKey;
  short: string;
  label: string;
  low: string;
  high: string;
  /** 스트레스처럼 낮을수록 좋은 문항 */
  lowerIsBetter?: boolean;
};

export const MOOD_SCALES: MoodScale[] = [
  { key: "mood", short: "기분", label: "지금 기분은 어떤가요?", low: "무거워요", high: "가벼워요" },
  { key: "ease", short: "편안함", label: "몸과 마음은 얼마나 편안한가요?", low: "긴장돼요", high: "편안해요" },
  { key: "stress", short: "스트레스", label: "스트레스는 어느 정도인가요?", low: "전혀 없어요", high: "아주 커요", lowerIsBetter: true },
];

/** 문항·눈금 버전. 문장이나 눈금을 고치면 버전을 올리고, 같은 버전끼리만 비교해요 */
export const MOOD_VERSION = "문항 v1";

export const MOOD_START: Mood = { mood: 5, ease: 5, stress: 5 };

/** 마음 지수(0–100): 세 문항의 평균을 100점으로 바꿔요. 스트레스는 낮을수록 좋게 뒤집어 더해요 */
export function mindIndex(m: Mood): number {
  return Math.round(((m.mood + m.ease + (10 - m.stress)) / 3) * 10);
}

/** 화면에 보이는 두 숫자(전 · 뒤)의 차이와 늘 맞도록, 반올림한 지수끼리 빼요 */
export function mindDelta(before: Mood, after: Mood): number {
  return mindIndex(after) - mindIndex(before);
}

/** 문항별로 좋아진 만큼(+). 스트레스는 줄어든 만큼이 + 예요 */
export function itemGain(scale: MoodScale, before: Mood, after: Mood): number {
  const d = after[scale.key] - before[scale.key];
  return round1(scale.lowerIsBetter ? -d : d);
}

export function deltaWord(d: number, unit = "점"): string {
  if (d > 0) return `${fmt(d)}${unit} 좋아졌어요`;
  if (d < 0) return `${fmt(-d)}${unit} 낮아졌어요`;
  return "그대로예요";
}

export function signed(d: number): string {
  return d > 0 ? `+${fmt(d)}` : d < 0 ? `−${fmt(-d)}` : "0";
}

export function percent(part: number, whole: number): number {
  return Math.round((part / whole) * 100);
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

// ── WELLNESS 탭 샘플(가상 수치) ──────────────────────────────────────────────
// 실제 운영에서는 동의한 손님의 전·후 기록을 이름 없이 모아 같은 모양으로 계산해요.

export type MonthStat = { label: string; n: number; before: number; after: number };

export const WELLNESS_SAMPLE = {
  period: "2026년 9–11월",
  participants: 128,
  /** 마음 지수가 오른 · 같은 · 내려간 손님 수 */
  outcome: { better: 116, same: 8, worse: 4 },
  /** 문항별 전·후 평균(0–10)과 그 문항이 좋아진 손님 수 */
  items: {
    mood: { before: 4.4, after: 8.1, better: 114 },
    ease: { before: 4.1, after: 7.9, better: 118 },
    stress: { before: 6.2, after: 2.3, better: 111 },
  } satisfies Record<MoodKey, { before: number; after: number; better: number }>,
  /** 달마다 마음 지수 평균(0–100) */
  months: [
    { label: "9월", n: 38, before: 39, after: 76 },
    { label: "10월", n: 47, before: 41, after: 79 },
    { label: "11월", n: 43, before: 43, after: 81 },
  ] satisfies MonthStat[],
};

/** 리추얼별 마음 지수 평균(가상 수치). 같은 문항이라 프로그램끼리 나란히 볼 수 있어요 */
export const WELLNESS_BY_RITUAL: { ritualId: string; label: string; n: number; before: number; after: number }[] = [
  { ritualId: "plant-flower", label: "플라워", n: 41, before: 40, after: 80 },
  { ritualId: "plant-green", label: "그린", n: 36, before: 42, after: 81 },
  { ritualId: "blue-landscape", label: "푸른 풍경", n: 27, before: 41, after: 76 },
  { ritualId: "blue-tiedye", label: "타이다이", n: 24, before: 42, after: 78 },
];

/** 재는 순서. 마지막 여운 체크는 아직 계획이라 "예정"으로 보여 줘요 */
export const WELLNESS_FLOW: { title: string; when: string; note: string; planned?: boolean }[] = [
  { title: "시작 전 체크", when: "도착해서 설명을 듣기 전", note: "장면집 05 · 세 문항 30초" },
  { title: "리추얼", when: "두 시간", note: "잎과 꽃을 놓고, 물들이고, 말려요" },
  { title: "끝난 뒤 체크", when: "작품을 걸고 떠나기 전", note: "장면집 15 · 같은 세 문항" },
  { title: "여운 체크", when: "일주일 뒤", note: "사진과 탄생기록서를 받을 때 한 번 더", planned: true },
];

/** 손님이 장면집에 남긴 한 줄(장면들의 예시 작품). 외국어는 한국어 뜻을 함께 적어요 */
export const WELLNESS_VOICE_KO: Record<string, string> = {
  "s-261121-002": "꽃잎 색이 생각보다 더 부드러웠어요.",
  "s-261116-001": "잎마다 제 그림자를 남겼어요.",
  "s-261109-002": "잎 모양이 그대로 편지가 됐어요.",
};

export function sampleBefore(): Mood {
  const { items } = WELLNESS_SAMPLE;
  return { mood: items.mood.before, ease: items.ease.before, stress: items.stress.before };
}

export function sampleAfter(): Mood {
  const { items } = WELLNESS_SAMPLE;
  return { mood: items.mood.after, ease: items.ease.after, stress: items.stress.after };
}
