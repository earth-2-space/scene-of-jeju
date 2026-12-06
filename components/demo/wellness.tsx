import type { Mood } from "@/lib/demo/data";
import { MOOD_SCALES, deltaWord, itemGain, mindIndex } from "@/lib/demo/wellness";

/*
 * 전·후 마음 변화 표시. 시작 전은 옅은 쪽빛, 끝난 뒤는 짙은 쪽빛이에요(물들수록 짙어져요).
 * 색은 한 색조의 두 단계라 색약에서도 밝기로 구분되고, 숫자를 늘 함께 적어 색만으로 읽지 않게 해요.
 */

const BEFORE_DOT = "bg-[#8a9ebd]";
const AFTER_DOT = "bg-jjok";
/** 카드 바탕(생지 위 흰 면 70%)과 같은 색. 점 둘레를 이 색으로 감싸 겹쳐도 또렷하게 해요 */
const RING = "ring-[#fbfaf8]";
const LABEL_COL = "grid-cols-[60px_1fr_84px] sm:grid-cols-[76px_1fr_96px]";

export function BeforeAfterLegend({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-3 text-[12px] text-ink-3 ${className}`}>
      <span className="flex items-center gap-1.5">
        <span className={`size-2.5 rounded-full ${BEFORE_DOT}`} aria-hidden="true" />
        시작 전
      </span>
      <span className="flex items-center gap-1.5">
        <span className={`size-2.5 rounded-full ${AFTER_DOT}`} aria-hidden="true" />
        끝난 뒤
      </span>
    </span>
  );
}

/** 덤벨 한 줄: 0~max 위에 시작 전 → 끝난 뒤 두 점을 잇고, 사이를 옅게 칠해요 */
export function Dumbbell({ before, after, max, label }: { before: number; after: number; max: number; label: string }) {
  const b = (before / max) * 100;
  const a = (after / max) * 100;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return (
    <div role="img" aria-label={label} title={label} className="relative mx-1.5 h-6">
      <div className="absolute inset-x-0 top-1/2 h-px bg-raw-line" />
      <div className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-jjok/30" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
      <span
        className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ${RING} ${BEFORE_DOT}`}
        style={{ left: `${b}%` }}
      />
      <span
        className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ${RING} ${AFTER_DOT}`}
        style={{ left: `${a}%` }}
      />
    </div>
  );
}

/** 덤벨 줄 아래 눈금(가운데 칸에만) */
export function DumbbellAxis({ max, ticks }: { max: number; ticks: number[] }) {
  return (
    <div className={`grid ${LABEL_COL} gap-3`} aria-hidden="true">
      <span />
      <div className="relative mx-1.5 h-4">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute top-0 -translate-x-1/2 text-[11px] text-ink-3 tabular-nums"
            style={{ left: `${(t / max) * 100}%` }}
          >
            {t}
          </span>
        ))}
      </div>
      <span />
    </div>
  );
}

export type DumbbellRow = { key: string; label: string; note?: string; before: number; after: number; aside: string };

/** 덤벨 여러 줄: 이름 · 덤벨 · 숫자(전 → 뒤)와 한 줄 설명 */
export function DumbbellList({ rows, max, ticks }: { rows: DumbbellRow[]; max: number; ticks: number[] }) {
  return (
    <div>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.key} className={`grid ${LABEL_COL} items-center gap-3`}>
            <span className="text-[13px] leading-tight font-medium break-keep">
              {r.label}
              {r.note && <span className="block text-[11px] font-normal text-ink-3">{r.note}</span>}
            </span>
            <Dumbbell before={r.before} after={r.after} max={max} label={`${r.label}: 시작 전 ${r.before}, 끝난 뒤 ${r.after}. ${r.aside}`} />
            <span className="text-right text-[13px] leading-tight tabular-nums">
              <span className="text-ink-3">{r.before} → </span>
              <span className="font-semibold">{r.after}</span>
              <span className="block text-[11px] text-ink-3">{r.aside}</span>
            </span>
          </li>
        ))}
      </ul>
      <DumbbellAxis max={max} ticks={ticks} />
    </div>
  );
}

/** 한 사람의 문항별 변화(0–10) */
export function MoodChange({ before, after }: { before: Mood; after: Mood }) {
  return (
    <DumbbellList
      max={10}
      ticks={[0, 5, 10]}
      rows={MOOD_SCALES.map((s) => {
        const g = itemGain(s, before, after);
        return {
          key: s.key,
          label: s.short,
          note: s.lowerIsBetter ? "낮을수록 좋아요" : undefined,
          before: before[s.key],
          after: after[s.key],
          aside: g > 0 ? `${g}점 좋아짐` : g < 0 ? `${-g}점 낮아짐` : "그대로",
        };
      })}
    />
  );
}

/** 마음 지수 전 → 뒤와 변화 한 줄 */
export function MindSummary({ before, after, size = "md" }: { before: Mood; after: Mood; size?: "md" | "lg" }) {
  const b = mindIndex(before);
  const a = mindIndex(after);
  const big = size === "lg";
  return (
    <div>
      <p className="text-[13px] text-ink-3">마음 지수 · 100점 만점</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className={`${big ? "text-[28px]" : "text-[20px]"} text-ink-3`}>{b}</span>
        <span aria-hidden="true" className="text-ink-3">
          →
        </span>
        <span className={`${big ? "text-[56px]" : "text-[36px]"} leading-none font-semibold`}>{a}</span>
      </p>
      <p className={`mt-2 ${big ? "text-[17px]" : "text-[15px]"} font-medium`}>{deltaWord(a - b)}</p>
    </div>
  );
}
