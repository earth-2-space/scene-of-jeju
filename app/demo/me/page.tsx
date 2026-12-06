"use client";

import Link from "next/link";
import { useState } from "react";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { BeforeAfterLegend, MindSummary, MoodChange } from "@/components/demo/wellness";
import { DEMO_SLOTS, PAST_VISIT, getCard, ritualName } from "@/lib/demo/data";
import { useDemo, type Publish } from "@/lib/demo/state";
import { deltaWord, mindIndex } from "@/lib/demo/wellness";

const TABS = ["워크북", "사진", "탄생기록서", "공개"] as const;
type Tab = (typeof TABS)[number];

const PHOTO_TONES: [string, string][] = [
  ["#7d8a4f", "#d9c9a3"],
  ["#5d6a3d", "#cfc6ad"],
  ["#a7ad86", "#ece5d3"],
  ["#6f7a5c", "#b9b39a"],
  ["#8b9468", "#e2dcc8"],
  ["#4f5a33", "#a8a284"],
];

/** 내 작업실: 예약 · 워크북 · 사진 · 탄생기록서 · 공개가 방문 번호 하나에 모여 있어요 */
export default function StudioPage() {
  const { state, requireLogin } = useDemo();
  const [tab, setTab] = useState<Tab>("워크북");

  if (!state.user) {
    return (
      <section className="mx-auto flex max-w-[440px] flex-col items-center gap-4 py-10 text-center">
        <PageTitle eyebrow="My studio" title="내 작업실" desc="예약부터 워크북, 사진, 탄생기록서까지 한곳에 모여요." />
        <button type="button" onClick={() => requireLogin()} className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-raw">
          간편 가입하고 열기
        </button>
      </section>
    );
  }

  const booking = state.booking;
  const slot = booking ? DEMO_SLOTS.find((s) => s.id === booking.slotId) : undefined;

  return (
    <div className="flex flex-col gap-10">
      <PageTitle eyebrow="My studio" title={`${state.user.name}님의 작업실`} desc="손님 번호 하나에 모든 방문이 쌓여요. 기본은 나만 보기예요." />

      <section aria-labelledby="next-visit" className="rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-6">
        <h2 id="next-visit" className="text-[13px] font-medium text-ink-3">
          다가오는 예약
        </h2>
        {booking && slot ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[17px] font-semibold">
                {slot.date}({slot.day}) {slot.time} · {ritualName(booking.ritualId)}
              </p>
              <p className="mt-0.5 text-[13px] text-ink-3">
                {booking.no} · 15분 전 도착 · 사전질문을 먼저 적으면 현장이 짧아져요
              </p>
            </div>
            <Tag tone="moss">확정</Tag>
            <TodayCheck />
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] text-ink-2">아직 다음 장면이 없어요.</p>
            <Link href="/demo/ritual" className="rounded-full border border-ink px-4 py-2 text-[13px] font-medium">
              다음 장면 예약하기
            </Link>
          </div>
        )}
      </section>

      <section aria-labelledby="past-visit">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="past-visit" className="font-serif text-[22px] font-semibold">
            지난 장면 · {PAST_VISIT.sceneName}
          </h2>
          <span className="text-[13px] text-ink-3">
            No. {PAST_VISIT.no} · {PAST_VISIT.date} · {ritualName(PAST_VISIT.ritualId)}
          </span>
        </div>

        <div role="tablist" aria-label="지난 장면 기록" className="mb-6 flex gap-1 overflow-x-auto border-b border-raw-line">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-[14px] ${
                tab === t ? "border-ink font-semibold" : "border-transparent text-ink-3 hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {tab === "워크북" && <Workbook />}
          {tab === "사진" && <Photos />}
          {tab === "탄생기록서" && <Certificate />}
          {tab === "공개" && <PublishPanel />}
        </div>
      </section>
    </div>
  );
}

/** 다가오는 예약 아래 · 오늘의 마음 체크. 현장에서는 태블릿으로 하고, 시연에서는 여기서 미리 해 봐요 */
function TodayCheck() {
  const { state } = useDemo();
  const { before, after } = state.checkin;
  return (
    <Link
      href="/demo/wellness/check"
      className="flex w-full items-center justify-between gap-4 rounded-[14px] border border-raw-line px-4 py-3 hover:border-ink-3"
    >
      <span className="text-[14px]">
        {before && after ? (
          <>
            <span className="block font-medium">
              오늘의 마음 지수 {mindIndex(before)} → {mindIndex(after)}
            </span>
            <span className="block text-[12px] text-ink-3">{deltaWord(mindIndex(after) - mindIndex(before))} · 결과 다시 보기</span>
          </>
        ) : (
          <>
            <span className="block font-medium">{before ? "끝난 뒤 마음 체크하기" : "현장 마음 체크 미리 해 보기"}</span>
            <span className="block text-[12px] text-ink-3">시작 전과 끝난 뒤, 같은 세 문항 · 현장에서는 태블릿으로 해요</span>
          </>
        )}
      </span>
      <span aria-hidden="true" className="text-ink-3">
        →
      </span>
    </Link>
  );
}

function Workbook() {
  const { before, after } = PAST_VISIT;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="flex flex-col gap-5 rounded-[18px] border border-raw-line bg-paper/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-semibold">물들기 전과 뒤의 나</h3>
          <BeforeAfterLegend />
        </div>
        <MindSummary before={before} after={after} />
        <MoodChange before={before} after={after} />
        <ul className="flex flex-col gap-1 border-t border-raw-line pt-4 text-[12px] text-ink-3">
          <li>세 문항(기분 · 편안함 · 스트레스)을 시작 전과 끝난 뒤에 똑같이 물어요. 문장과 눈금은 바꾸지 않아요.</li>
          <li>마음 지수는 세 문항을 100점으로 바꾼 평균이에요. 스트레스는 낮을수록 좋게 뒤집어 더해요.</li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <Link href="/demo/wellness" className="rounded-full border border-ink px-4 py-2 text-[13px] font-medium">
            다른 손님들의 변화 보기
          </Link>
          <Link href="/demo/wellness/check" className="rounded-full border border-raw-line px-4 py-2 text-[13px] text-ink-2 hover:border-ink-3">
            마음 체크 직접 해 보기
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="rounded-[18px] border border-raw-line bg-paper/70 p-5">
          <h3 className="text-[13px] font-medium text-ink-3">나의 장면 한 줄</h3>
          <p className="mt-2 font-serif text-[19px] leading-snug">“{PAST_VISIT.line}”</p>
        </div>
        <figure className="rounded-[18px] border border-raw-line bg-paper/70 p-3">
          <PhotoSlot swatch={["#e8e3d8", "#d9d2c4"]} src={PAST_VISIT.sketch} alt="나의 장면 스케치" sizes="320px" className="aspect-[4/3]" />
          <figcaption className="px-2 pt-2 text-[12px] text-ink-3">장면집 08 · 나의 장면 스케치</figcaption>
        </figure>
        <div className="rounded-[18px] border border-raw-line bg-paper/70 p-5">
          <h3 className="text-[13px] font-medium text-ink-3">단어 셋</h3>
          <div className="mt-2 flex gap-2">
            {PAST_VISIT.words.map((w) => (
              <Tag key={w}>{w}</Tag>
            ))}
          </div>
        </div>
        <p className="text-[12px] text-ink-3">현장 태블릿에서 쓴 장면집이에요. 1주 동안 남은 칸을 더 채울 수 있어요.</p>
      </div>
    </div>
  );
}

function Photos() {
  const { state, dispatch } = useDemo();
  const base = PAST_VISIT.photos.length;
  const total = base + state.uploads;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-ink-2">
          사진 {total}장 · 선생님이 고른 사진과 내가 올린 사진이 함께 있어요.
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => dispatch({ type: "upload" })} className="rounded-full border border-ink px-4 py-2 text-[13px] font-medium">
            바로 올리기
          </button>
          <button
            type="button"
            disabled={state.received}
            onClick={() => dispatch({ type: "receive" })}
            className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-raw disabled:opacity-50"
          >
            {state.received ? "받았어요" : "사진 받기"}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: total }, (_, i) => (
          <PhotoSlot
            key={i}
            swatch={PHOTO_TONES[i % PHOTO_TONES.length]}
            src={i < base ? PAST_VISIT.photos[i] : undefined}
            label={i >= base ? "방금 올림" : ""}
            sizes="(min-width: 1024px) 16vw, 33vw"
            className="aspect-square"
          />
        ))}
      </div>
      <p className="mt-4 text-[12px] text-ink-3">원본은 회사 드라이브에 보관하고, 여기에는 고른 사진만 보여요. 리뷰를 남기면 추가 컷을 보내 드려요.</p>
    </div>
  );
}

function Certificate() {
  const rows: [string, string][] = [
    ["지은 이", "윤*"],
    ["탄생일", PAST_VISIT.date],
    ["리추얼", ritualName(PAST_VISIT.ritualId)],
    ["아이템", PAST_VISIT.item],
    ["소재", PAST_VISIT.fabric],
    ["매염", PAST_VISIT.mordant],
    ["날씨", PAST_VISIT.weather],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <PhotoSlot
        swatch={["#7d8a4f", "#d9c9a3"]}
        src={PAST_VISIT.photo}
        alt={PAST_VISIT.sceneName}
        sizes="(min-width: 1024px) 45vw, 100vw"
        className="aspect-[4/5]"
      />
      <article className="rounded-[20px] border border-ink/70 bg-paper p-6 sm:p-8">
        <p className="font-serif text-[12px] tracking-[0.18em] text-ink-3 uppercase">Certificate of birth</p>
        <h3 className="mt-2 font-serif text-[28px] leading-tight font-semibold">{PAST_VISIT.sceneName}</h3>
        <p className="mt-1 font-serif text-[14px] text-ink-3">No. {PAST_VISIT.no}</p>
        <dl className="mt-6 grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 text-[14px]">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-ink-3">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <dt className="text-ink-3">그날의 자연</dt>
          <dd className="flex flex-wrap gap-1.5">
            {PAST_VISIT.nature.map((id) => {
              const c = getCard(id);
              return c ? (
                <Link key={id} href={`/demo/colors/${id}`} className="underline underline-offset-4">
                  {c.nameKo}
                </Link>
              ) : null;
            })}
          </dd>
        </dl>
        <p className="mt-6 border-t border-raw-line pt-4 font-serif text-[16px]">“{PAST_VISIT.line}”</p>
        <p className="mt-4 text-[12px] text-ink-3">그날의 자연 3가지가 자연도감 카드로 모였어요.</p>
      </article>
    </div>
  );
}

const PUBLISH_STEPS: { id: Publish; label: string }[] = [
  { id: "private", label: "나만 보기" },
  { id: "pending", label: "승인 대기" },
  { id: "public", label: "전시실에 걸림" },
];

function PublishPanel() {
  const { state, dispatch } = useDemo();
  const at = PUBLISH_STEPS.findIndex((s) => s.id === state.publish);
  return (
    <div className="max-w-[640px]">
      <ol className="mb-6 flex items-center gap-2 text-[13px]">
        {PUBLISH_STEPS.map((s, i) => (
          <li key={s.id} className="flex items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 ${
                i === at ? "border-ink bg-ink text-raw" : i < at ? "border-ink text-ink" : "border-raw-line text-ink-3"
              }`}
            >
              {s.label}
            </span>
            {i < PUBLISH_STEPS.length - 1 && <span className="text-ink-3">→</span>}
          </li>
        ))}
      </ol>

      <fieldset className="rounded-[18px] border border-raw-line bg-paper/70 p-5">
        <legend className="px-1 text-[13px] font-medium text-ink-3">공개할 것</legend>
        {["작품 사진", "장면의 이름과 한 문장", "탄생기록서 내용"].map((item) => (
          <label key={item} className="flex items-center gap-2 py-1.5 text-[14px]">
            <input type="checkbox" defaultChecked className="size-4 accent-ink" disabled={state.publish !== "private"} />
            {item}
          </label>
        ))}
        <p className="mt-2 text-[12px] text-ink-3">다른 사람 얼굴이 나온 사진은 그분 동의 없이 공개하지 않아요. 언제든 끌 수 있어요.</p>
      </fieldset>

      <div className="mt-5 flex flex-wrap gap-2">
        {state.publish === "private" && (
          <button type="button" onClick={() => dispatch({ type: "publish", to: "pending" })} className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
            전시실에 공개 신청
          </button>
        )}
        {state.publish === "pending" && (
          <>
            <span className="rounded-full border border-raw-line px-4 py-2.5 text-[14px] text-ink-2">대표님 확인을 기다리고 있어요</span>
            <button type="button" onClick={() => dispatch({ type: "publish", to: "public" })} className="rounded-full border border-dashed border-ink-3 px-4 py-2.5 text-[13px] text-ink-2">
              시연: 어드민에서 승인된 모습 보기
            </button>
          </>
        )}
        {state.publish === "public" && (
          <>
            <Link href="/demo/scenes/s-261128-003" className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
              전시실에서 보기
            </Link>
            <button type="button" onClick={() => dispatch({ type: "publish", to: "private" })} className="rounded-full border border-ink px-4 py-2.5 text-[14px]">
              공개 끄기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
