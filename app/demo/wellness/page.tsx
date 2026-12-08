import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageTitle, Tag } from "@/components/demo/ui";
import { BeforeAfterLegend, DumbbellList } from "@/components/demo/wellness";
import { MyWellness } from "@/components/demo/wellness-mine";
import { DEMO_SCENES, ritualName } from "@/lib/demo/data";
import {
  MOOD_SCALES,
  MOOD_VERSION,
  WELLNESS_BY_RITUAL,
  WELLNESS_FLOW,
  WELLNESS_SAMPLE,
  WELLNESS_VOICE_KO,
  itemGain,
  mindIndex,
  percent,
  sampleAfter,
  sampleBefore,
  signed,
} from "@/lib/demo/wellness";

export const metadata: Metadata = { title: "웰니스" };

const S = WELLNESS_SAMPLE;
const BEFORE = sampleBefore();
const AFTER = sampleAfter();
const INDEX_BEFORE = mindIndex(BEFORE);
const INDEX_AFTER = mindIndex(AFTER);

/** 좋아짐 · 그대로 · 낮아짐. 양 끝은 쪽빛과 감빛, 가운데는 회색이에요(색약 검사 통과) */
const OUTCOME = [
  {
    key: "better",
    label: "좋아졌어요",
    n: S.outcome.better,
    color: "bg-[#3866aa]",
    text: "text-[#fff]",
  },
  {
    key: "same",
    label: "그대로예요",
    n: S.outcome.same,
    color: "bg-[#cfc9bb]",
    text: "text-ink",
  },
  {
    key: "worse",
    label: "낮아졌어요",
    n: S.outcome.worse,
    color: "bg-[#c47a3f]",
    text: "text-[#fff]",
  },
] as const;

/**
 * WELLNESS: 리추얼 전과 후, 손님이 직접 체크한 마음의 변화를 같은 문항 · 같은 계산으로 쌓아요.
 * 치유관광의 성과를 보여 주는 탭이라 숫자는 모두 "가상 수치 · 샘플"로 표시해요.
 */
export default function WellnessPage() {
  const betterRate = percent(S.outcome.better, S.participants);
  const stressBetter = S.items.stress.better;

  return (
    <div className="flex flex-col gap-14">
      <div>
        <PageTitle
          eyebrow="Wellness · 치유 기록"
          title="물들이는 두 시간, 달라진 마음"
          desc="리추얼 전과 끝난 뒤, 손님이 직접 체크한 마음의 변화를 같은 문항 · 같은 계산으로 기록해요."
        />
        <div className="-mt-4 flex flex-wrap items-center gap-2">
          <Tag tone="jjok">가상 수치 · 샘플</Tag>
          <Tag>
            {S.period} · {S.participants}명
          </Tag>
          <Tag>{MOOD_VERSION}</Tag>
        </div>
      </div>

      {/* 1. 대표 숫자 */}
      <section
        aria-labelledby="headline"
        className="grid gap-4 lg:grid-cols-[1.5fr_1fr]"
      >
        <div className="flex flex-col justify-between gap-6 rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-7">
          <div>
            <h2 id="headline" className="text-[14px] font-medium text-ink-2">
              마음 지수가 좋아진 손님
            </h2>
            <p className="mt-2 text-[64px] leading-none font-semibold tracking-[-0.02em]">
              {betterRate}%
            </p>
            <p className="mt-2 text-[14px] text-ink-3">
              {S.participants}명 중 {S.outcome.better}명 · 끝난 뒤 마음 지수가
              1점 이상 오른 손님
            </p>
          </div>
          <OutcomeBar />
        </div>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <StatTile
            label="평균 마음 지수"
            value={`${INDEX_BEFORE} → ${INDEX_AFTER}`}
            sub={`${INDEX_AFTER - INDEX_BEFORE}점 올랐어요 · 100점 만점`}
          />
          <StatTile
            label="스트레스가 줄어든 손님"
            value={`${percent(stressBetter, S.participants)}%`}
            sub={`${S.participants}명 중 ${stressBetter}명`}
          />
          <StatTile
            label="참여한 손님"
            value={`${S.participants}명`}
            sub={S.months.map((m) => `${m.label} ${m.n}`).join(" · ")}
          />
        </ul>
      </section>

      {/* 2. 어떻게 재나요: 네 단계 */}
      <section aria-labelledby="flow">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="flow"
              className="font-serif text-[24px] leading-tight font-semibold sm:text-[28px]"
            >
              이렇게 재요
            </h2>
            <p className="mt-1 text-[14px] text-ink-2">
              같은 세 문항(기분 · 편안함 · 스트레스)을 리추얼 앞뒤로 똑같이
              물어요.
            </p>
          </div>
          <Link
            href="/demo/wellness/check"
            className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw"
          >
            마음 체크 해 보기
          </Link>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WELLNESS_FLOW.map((f, i) => (
            <li
              key={f.title}
              className={`flex flex-col gap-2 rounded-[18px] border p-5 ${f.planned ? "border-dashed border-ink-3/60" : "border-raw-line bg-paper/70"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-[13px] tracking-[0.12em] text-ink-3">
                  0{i + 1}
                </span>
                {f.planned && <Tag>예정</Tag>}
              </div>
              <h3 className="text-[17px] font-semibold">{f.title}</h3>
              <p className="text-[14px] text-ink-2">{f.when}</p>
              <p className="text-[12px] text-ink-3">{f.note}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. 변화: 문항별 · 리추얼별 · 달마다 · 내 기록 */}
      <section aria-labelledby="change">
        <h2
          id="change"
          className="mb-5 font-serif text-[24px] leading-tight font-semibold sm:text-[28px]"
        >
          달라진 마음
        </h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="문항별 평균" unit="10점 만점">
            <DumbbellList
              max={10}
              ticks={[0, 5, 10]}
              rows={MOOD_SCALES.map((s) => ({
                key: s.key,
                label: s.short,
                note: s.lowerIsBetter ? "낮을수록 좋아요" : undefined,
                before: S.items[s.key].before,
                after: S.items[s.key].after,
                aside: `좋아진 손님 ${percent(S.items[s.key].better, S.participants)}%`,
              }))}
            />
          </ChartCard>

          <ChartCard title="리추얼별 마음 지수" unit="100점 만점">
            <DumbbellList
              max={100}
              ticks={[0, 50, 100]}
              rows={WELLNESS_BY_RITUAL.map((r) => ({
                key: r.ritualId,
                label: r.label,
                note: `${r.n}명`,
                before: r.before,
                after: r.after,
                aside: `${signed(r.after - r.before)}점`,
              }))}
            />
            <p className="mt-3 text-[12px] text-ink-3">
              같은 문항이라 프로그램끼리 나란히 볼 수 있어요.
            </p>
          </ChartCard>

          <ChartCard title="달마다 마음 지수" unit="100점 만점">
            <DumbbellList
              max={100}
              ticks={[0, 50, 100]}
              rows={S.months.map((m) => ({
                key: m.label,
                label: m.label,
                note: `${m.n}명`,
                before: m.before,
                after: m.after,
                aside: `${signed(m.after - m.before)}점`,
              }))}
            />
          </ChartCard>

          <MyWellness />
        </div>
      </section>

      {/* 4. 손님의 한 줄 */}
      <section aria-labelledby="voices">
        <div className="mb-5">
          <h2
            id="voices"
            className="font-serif text-[24px] leading-tight font-semibold sm:text-[28px]"
          >
            장면집에 남긴 한 줄
          </h2>
          <p className="mt-1 text-[14px] text-ink-2">
            숫자 옆에 손님의 말을 함께 남겨요. 누르면 그 장면으로 가요.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* 내 작품(나만 보기)은 빼고, 전시실에 걸린 장면의 한 줄만 보여요 */}
          {DEMO_SCENES.filter((s) => !s.mine).map((s) => (
            <li key={s.id}>
              <Link
                href={`/demo/scenes/${s.id}`}
                className="flex h-full flex-col justify-between gap-4 rounded-[18px] border border-raw-line bg-paper/70 p-5 hover:border-ink-3"
              >
                <span>
                  <span className="block font-serif text-[18px] leading-snug">
                    “{s.line}”
                  </span>
                  {WELLNESS_VOICE_KO[s.id] && (
                    <span className="mt-1.5 block text-[13px] text-ink-3">
                      {WELLNESS_VOICE_KO[s.id]}
                    </span>
                  )}
                </span>
                <span className="text-[12px] text-ink-3">
                  {s.author} · {ritualName(s.ritualId)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. 계산 방법 · 표 */}
      <section
        aria-labelledby="how"
        className="grid gap-6 border-t border-ink pt-8 lg:grid-cols-[1fr_1.6fr]"
      >
        <div>
          <h2
            id="how"
            className="font-serif text-[24px] leading-tight font-semibold"
          >
            어떻게 계산하나요
          </h2>
          <p className="mt-2 text-[14px] text-ink-2">
            손님마다, 달마다, 리추얼마다 같은 방법으로 재야 서로 비교할 수
            있어요.
          </p>
        </div>
        <dl className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 text-[14px] sm:grid-cols-[112px_1fr]">
          <dt className="text-ink-3">문항</dt>
          <dd>
            기분 · 편안함 · 스트레스, 0부터 10까지. 문장과 눈금은 버전(
            {MOOD_VERSION})으로 고정해요
          </dd>
          <dt className="text-ink-3">마음 지수</dt>
          <dd>
            (기분 + 편안함 + (10 − 스트레스)) ÷ 3 × 10
            <span className="block text-[12px] text-ink-3">
              100점 만점. 스트레스는 낮을수록 좋게 뒤집어 더해요
            </span>
          </dd>
          <dt className="text-ink-3">좋아진 손님</dt>
          <dd>끝난 뒤 마음 지수가 1점 이상 오른 손님의 비율</dd>
          <dt className="text-ink-3">쓰지 않는 계산</dt>
          <dd>
            처음 점수 대비 %(4 → 8 = +100%)
            <span className="block text-[12px] text-ink-3">
              처음 점수가 낮을수록 부풀려지고, 0점에서 시작하면 계산이 안 돼요
            </span>
          </dd>
          <dt className="text-ink-3">누구의 기록</dt>
          <dd>
            통계에 동의한 손님의 기록만 이름 없이 모아요. 개인 기록은 내
            작업실에서 나만 봐요
          </dd>
        </dl>
      </section>

      <details className="-mt-6 rounded-[16px] border border-raw-line bg-paper/70 px-5 py-4">
        <summary className="cursor-pointer text-[14px] font-medium">
          표로 보기
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[13px] tabular-nums">
            <thead className="text-ink-3">
              <tr className="border-b border-raw-line">
                <th className="py-2 pr-4 font-normal">구분</th>
                <th className="py-2 pr-4 font-normal">시작 전</th>
                <th className="py-2 pr-4 font-normal">끝난 뒤</th>
                <th className="py-2 pr-4 font-normal">변화</th>
                <th className="py-2 font-normal">좋아진 손님</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-raw-line font-medium">
                <td className="py-2 pr-4">마음 지수 (100점)</td>
                <td className="py-2 pr-4">{INDEX_BEFORE}</td>
                <td className="py-2 pr-4">{INDEX_AFTER}</td>
                <td className="py-2 pr-4">
                  {signed(INDEX_AFTER - INDEX_BEFORE)}
                </td>
                <td className="py-2">
                  {betterRate}% ({S.outcome.better}명)
                </td>
              </tr>
              {MOOD_SCALES.map((s) => (
                <tr key={s.key} className="border-b border-raw-line">
                  <td className="py-2 pr-4">
                    {s.short} (10점{s.lowerIsBetter ? ", 낮을수록 좋음" : ""})
                  </td>
                  <td className="py-2 pr-4">{S.items[s.key].before}</td>
                  <td className="py-2 pr-4">{S.items[s.key].after}</td>
                  <td className="py-2 pr-4">
                    {signed(itemGain(s, BEFORE, AFTER))} (좋아진 쪽)
                  </td>
                  <td className="py-2">
                    {percent(S.items[s.key].better, S.participants)}% (
                    {S.items[s.key].better}명)
                  </td>
                </tr>
              ))}
              {WELLNESS_BY_RITUAL.map((r) => (
                <tr key={r.ritualId} className="border-b border-raw-line">
                  <td className="py-2 pr-4">
                    {ritualName(r.ritualId)} ({r.n}명)
                  </td>
                  <td className="py-2 pr-4">{r.before}</td>
                  <td className="py-2 pr-4">{r.after}</td>
                  <td className="py-2 pr-4">{signed(r.after - r.before)}</td>
                  <td className="py-2 text-ink-3">—</td>
                </tr>
              ))}
              {S.months.map((m) => (
                <tr
                  key={m.label}
                  className="border-b border-raw-line last:border-b-0"
                >
                  <td className="py-2 pr-4">
                    {m.label} ({m.n}명)
                  </td>
                  <td className="py-2 pr-4">{m.before}</td>
                  <td className="py-2 pr-4">{m.after}</td>
                  <td className="py-2 pr-4">{signed(m.after - m.before)}</td>
                  <td className="py-2 text-ink-3">—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="-mt-8 text-[12px] text-ink-3">
        이 화면의 숫자는 가상 수치예요. 실제 운영에서는 관리자 화면에서 같은
        계산으로 모아요. 연구 기록은{" "}
        <Link href="/demo/lab" className="underline underline-offset-4">
          LAB
        </Link>
        에서 이어져요.
      </p>
    </div>
  );
}

function ChartCard({
  title,
  unit,
  children,
}: {
  title: string;
  unit: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold">
          {title} <span className="font-normal text-ink-3">· {unit}</span>
        </h3>
        <BeforeAfterLegend />
      </div>
      {children}
    </section>
  );
}

function StatTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <li className="rounded-[18px] border border-raw-line bg-paper/70 px-5 py-4">
      <p className="text-[13px] text-ink-3">{label}</p>
      <p className="mt-1 text-[26px] leading-tight font-semibold">{value}</p>
      <p className="mt-0.5 text-[12px] text-ink-3">{sub}</p>
    </li>
  );
}

/** 손님 전체를 좋아짐 · 그대로 · 낮아짐으로 나눈 막대. 칸이 넓은 첫 칸에만 비율을 적어요 */
function OutcomeBar() {
  const total = S.participants;
  return (
    <figure>
      <div
        role="img"
        aria-label={OUTCOME.map(
          (o) => `${o.label} ${o.n}명(${percent(o.n, total)}%)`,
        ).join(", ")}
        className="flex h-7 gap-0.5"
      >
        {OUTCOME.map((o, i) => (
          <div
            key={o.key}
            title={`${o.label} ${o.n}명 · ${percent(o.n, total)}%`}
            className={`flex h-full items-center rounded-[4px] ${o.color} ${o.text}`}
            style={{ width: `${(o.n / total) * 100}%` }}
          >
            {i === 0 && (
              <span className="pl-2.5 text-[12px] font-semibold">
                {percent(o.n, total)}%
              </span>
            )}
          </div>
        ))}
      </div>
      <figcaption className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-2">
        {OUTCOME.map((o, i) => (
          <span key={o.key} className="flex items-center gap-1.5">
            <span
              className={`size-2.5 rounded-[3px] ${o.color}`}
              aria-hidden="true"
            />
            {o.label} {o.n}명{i === 0 ? "" : ` · ${percent(o.n, total)}%`}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
