import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { LAB_BATCHES, LAB_NOTES, LAB_PHOTO, LAB_STEPS, type LabNoteStatus } from "@/lib/demo/data";

const STATUS_TONE: Record<LabNoteStatus, "moss" | "line" | "jjok"> = {
  "기록 중": "moss",
  "준비 중": "line",
  비전: "jjok",
};

export const metadata: Metadata = { title: "감염색 연구노트" };

// 클라이언트 시연 리스트 5번(감염색 연구노트) 내용을 그대로 옮겼어요
const NOW_NEXT = [
  {
    label: "지금",
    text: "기준값과 통계가 없어 발색이 제각각이에요.",
    sub: "원리와 기초 교육 자료 없이 구전으로만 이어져 왔어요.",
  },
  {
    label: "쌓으면",
    text: "통계에 바탕한 감염 레시피로 대량화할 수 있어요.",
    sub: "날씨 · 햇빛 시간 · 명도를 매번 같은 방식으로 기록해요.",
  },
  {
    label: "그다음",
    text: "감염 라이프스타일 제품으로 웰니스 · 글로벌 리빙 시장에 닿아요.",
    sub: "자연 발수 · 방수, 자외선 차단, 피부염 완화를 살린 제품으로요.",
  },
];

/** LAB · 감염색 연구노트(브랜드 시그니처). 차트 숫자는 모두 가상 수치예요. */
export default function LabPage() {
  return (
    <div className="flex flex-col gap-14">
      <PageTitle
        eyebrow="Signature · Persimmon dye lab"
        title="감염색 연구노트"
        desc="감 · 햇빛 · 바람 · 물로만 하는, 가장 순수한 제주 전통 염색. 구전으로만 이어지던 과정을 데이터로 남겨요."
      />
      <a href="#notes" className="-mt-10 w-fit text-[13px] text-ink-2 underline underline-offset-4 hover:text-ink">
        다른 연구노트 {LAB_NOTES.length}개 보기 ↓
      </a>

      {/* 사진 옆에 지금 → 쌓으면 → 그다음을 위에서 아래로 이어요. 마지막 줄(도착점)만 감물 갈색으로 */}
      <section className="grid gap-8 sm:grid-cols-[200px_1fr] sm:items-stretch lg:grid-cols-[260px_1fr] lg:gap-12">
        <PhotoSlot
          swatch={["#6b4a33", "#b07a45"]}
          src={LAB_PHOTO}
          alt="006 Persimmon"
          label=""
          sizes="(min-width: 1024px) 260px, (min-width: 640px) 200px, 100vw"
          className="hidden aspect-[2/3] sm:block"
        />
        <ol className="flex flex-col border-t border-ink">
          {NOW_NEXT.map((n, i) => {
            const last = i === NOW_NEXT.length - 1;
            return (
              <li
                key={n.label}
                className="grid flex-1 grid-cols-[72px_1fr] content-start gap-4 border-b border-raw-line py-6 last:border-b-0 sm:grid-cols-[96px_1fr] sm:py-7"
              >
                <p className="flex flex-col gap-1">
                  <span className="font-serif text-[12px] tracking-[0.14em] text-ink-3 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`text-[14px] font-semibold ${last ? "text-[#6b4a33]" : "text-ink-2"}`}>{n.label}</span>
                </p>
                <div>
                  <p className={`text-[19px] leading-snug font-semibold sm:text-[21px] ${last ? "text-[#6b4a33]" : ""}`}>{n.text}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{n.sub}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <div>
          <h2 className="font-serif text-[24px] font-semibold">감물이 색이 되기까지</h2>
          <ol className="mt-5 flex flex-col gap-4 border-l border-raw-line pl-5">
            {LAB_STEPS.map((s) => (
              <li key={s.day} className="relative">
                <span className="absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-[#8a5a36]" aria-hidden="true" />
                <p className="text-[12px] text-ink-3">{s.day}</p>
                <p className="text-[16px] font-semibold">{s.title}</p>
                <p className="text-[14px] text-ink-2">{s.note}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2">
            {["자연 발수 · 방수", "자외선 차단", "피부염 완화"].map((b) => (
              <Tag key={b} tone="moss">
                {b}
              </Tag>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[16px] font-semibold">햇빛에 둔 날과 색의 깊이</h2>
            <Tag>가상 수치</Tag>
          </div>
          <p className="mt-1 text-[13px] text-ink-3">명도(L*)가 낮을수록 짙은 갈색이에요. 날씨 · 햇빛 시간을 함께 기록해요.</p>
          <LabChart />
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-2">
            {LAB_BATCHES.map((b) => (
              <li key={b.name} className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4" style={{ background: b.color }} />
                {b.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-[24px] font-semibold">기록 한 장</h2>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {["#c9b48f", "#b89a6e", "#a6845a", "#94704a", "#81603e", "#6b4a33"].map((c, i) => (
            <div key={c} className="flex flex-col gap-1.5">
              <PhotoSlot swatch={[c, c]} label="" className="aspect-square" />
              <span className="text-[12px] text-ink-3">{[0, 2, 4, 6, 9, 14][i]}일째</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-ink-3">
          특정 계절에만 할 수 있고 손이 많이 가서, 이어받을 사람이 없으면 잊혀요. 매번의 기록이 다음 사람의 교과서가 돼요.
        </p>
      </section>

      {/* 대표 노트(감염색) 아래에 이어지는 다른 연구노트. 상태는 숨기지 않고 표시해요 */}
      <section id="notes" aria-labelledby="notes-title" className="scroll-mt-24 border-t border-ink pt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="notes-title" className="font-serif text-[24px] font-semibold">
            다른 연구노트
          </h2>
          <p className="text-[14px] text-ink-2">감염색 말고도 기록을 이어 가고 있어요.</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAB_NOTES.map((n) => (
            <li key={n.id} className="flex flex-col rounded-[18px] border border-raw-line bg-paper/70 p-5">
              <span className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
                {n.swatch.map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </span>
              <div className="mt-4 flex items-center justify-between gap-3">
                <h3 className="text-[17px] font-semibold">{n.title}</h3>
                <Tag tone={STATUS_TONE[n.status]}>{n.status}</Tag>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{n.summary}</p>
              {n.link && (
                <Link href={n.link.href} className="mt-auto w-fit pt-4 text-[13px] font-medium underline underline-offset-4">
                  {n.link.label} →
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** 가벼운 선 차트(SVG). 라이브러리 없이 그려요. */
function LabChart() {
  const W = 560;
  const H = 240;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const days = LAB_BATCHES[0].values.length - 1;
  const yMin = 35;
  const yMax = 85;
  const x = (d: number) => pad.l + (d / days) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + ((yMax - v) / (yMax - yMin)) * (H - pad.t - pad.b);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="햇빛에 둔 날에 따른 명도 변화(가상 수치)">
      {[40, 50, 60, 70, 80].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#d9d2c4" strokeWidth="0.5" />
          <text x={pad.l - 8} y={y(v)} textAnchor="end" dominantBaseline="central" fontSize="11" fill="#6f6b63">
            {v}
          </text>
        </g>
      ))}
      {[0, 7, 14].map((d) => (
        <text key={d} x={x(d)} y={H - 8} textAnchor="middle" fontSize="11" fill="#6f6b63">
          {d}일
        </text>
      ))}
      {LAB_BATCHES.map((b) => (
        <polyline
          key={b.name}
          fill="none"
          stroke={b.color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={b.values.map((v, d) => `${x(d)},${y(v)}`).join(" ")}
        />
      ))}
    </svg>
  );
}
