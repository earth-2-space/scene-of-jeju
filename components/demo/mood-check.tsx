"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { DYEING_PHOTO, type Mood } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import {
  MOOD_SCALES,
  MOOD_START,
  MOOD_VERSION,
  WELLNESS_SAMPLE,
  deltaWord,
  mindIndex,
  sampleAfter,
  sampleBefore,
  type MoodScale,
} from "@/lib/demo/wellness";
import { PhotoSlot, Tag } from "./ui";
import { BeforeAfterLegend, MindSummary, MoodChange } from "./wellness";

type Step = "intro" | "before" | "during" | "after" | "result";

const STEPS: { id: Exclude<Step, "intro">; label: string }[] = [
  { id: "before", label: "시작 전" },
  { id: "during", label: "리추얼" },
  { id: "after", label: "끝난 뒤" },
  { id: "result", label: "변화" },
];

/**
 * 오늘의 마음 체크(시연). 시작 전 → 리추얼(건너뛰기) → 끝난 뒤 → 변화 순서로 넘어가요.
 * 실제로는 현장 태블릿 장면집 05 · 15번 화면이고, 문항과 눈금은 같아요.
 */
export function MoodCheckFlow() {
  const { state, dispatch } = useDemo();
  const { before, after } = state.checkin;
  // 다시 들어오면 멈춘 곳부터 이어가요
  const [step, setStep] = useState<Step>(() => (before && after ? "result" : before ? "after" : "intro"));
  const [draft, setDraft] = useState<Mood>(MOOD_START);

  function go(next: Step) {
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  // "처음으로" 등으로 기록이 비면 처음 화면으로 돌아가요
  const view: Step = step === "result" && !(before && after) ? "intro" : step;

  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      {view !== "intro" && <Stepper current={view} />}

      {view === "intro" && (
        <section className="flex flex-col gap-5 rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-7">
          <p className="text-[15px] leading-relaxed text-ink-2">
            물들이기 전과 끝난 뒤, <strong className="font-semibold text-ink">같은 세 문항</strong>에 0부터 10까지 답해요. 30초면 끝나요.
          </p>
          <dl className="grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 text-[14px]">
            <dt className="text-ink-3">시작 전</dt>
            <dd>도착해서 설명을 듣기 전에</dd>
            <dt className="text-ink-3">끝난 뒤</dt>
            <dd>작품을 걸고 떠나기 전에</dd>
            <dt className="text-ink-3">문항</dt>
            <dd>기분 · 편안함 · 스트레스 ({MOOD_VERSION}, 문장과 눈금은 바꾸지 않아요)</dd>
          </dl>
          <p className="text-[12px] leading-relaxed text-ink-3">
            실제로는 현장 태블릿 장면집 05 · 15번 화면에서 해요. 답은 나만 보기이고, 동의한 경우에만 이름 없이 웰니스 통계에 더해져요.
          </p>
          <button type="button" onClick={() => go("before")} className="h-12 rounded-full bg-ink text-[15px] font-medium text-raw">
            시작 전 체크하기
          </button>
        </section>
      )}

      {(view === "before" || view === "after") && (
        <section aria-labelledby="check-title" className="flex flex-col gap-4">
          <div>
            <p className="text-[12px] text-ink-3">{view === "before" ? "장면집 05" : "장면집 15"}</p>
            <h2 id="check-title" className="mt-1 font-serif text-[24px] leading-tight font-semibold">
              {view === "before" ? "물들기 전의 나" : "물든 뒤의 나"}
            </h2>
            <p className="mt-1 text-[14px] text-ink-2">
              {view === "before"
                ? "지금 마음에 가까운 숫자로 옮겨 주세요."
                : "시작 전에 적은 숫자는 가려 뒀어요. 앞의 답에 끌려가지 않고 지금 마음대로 적어 주세요."}
            </p>
          </div>
          {MOOD_SCALES.map((s) => (
            <MoodSlider key={s.key} scale={s} value={draft[s.key]} onChange={(v) => setDraft((d) => ({ ...d, [s.key]: v }))} />
          ))}
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "check", phase: view, mood: draft });
              setDraft(MOOD_START);
              go(view === "before" ? "during" : "result");
            }}
            className="h-12 rounded-full bg-ink text-[15px] font-medium text-raw"
          >
            {view === "before" ? "다 적었어요" : "변화 보기"}
          </button>
        </section>
      )}

      {view === "during" && (
        <section className="flex flex-col gap-4">
          <PhotoSlot swatch={["#e8e3d8", "#d9d2c4"]} src={DYEING_PHOTO} alt="물들인 천을 벽에 건 모습" sizes="640px" className="aspect-[16/10]" />
          <div>
            <h2 className="font-serif text-[24px] leading-tight font-semibold">리추얼을 하고 있어요</h2>
            <p className="mt-1 text-[14px] text-ink-2">잎을 놓고, 물들이고, 말려요. 두 시간쯤 걸려요.</p>
          </div>
          <Tag>시연에서는 두 시간을 건너뛰어요</Tag>
          <button type="button" onClick={() => go("after")} className="h-12 rounded-full bg-ink text-[15px] font-medium text-raw">
            끝났어요 · 끝난 뒤 체크하기
          </button>
        </section>
      )}

      {view === "result" && before && after && (
        <section aria-labelledby="result-title" className="flex flex-col gap-5">
          <h2 id="result-title" className="font-serif text-[24px] leading-tight font-semibold">
            오늘의 마음 변화
          </h2>
          <div className="flex flex-col gap-6 rounded-[20px] border border-raw-line bg-paper/70 p-5 sm:p-7">
            <MindSummary before={before} after={after} size="lg" />
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[14px] font-semibold">문항별</h3>
                <BeforeAfterLegend />
              </div>
              <MoodChange before={before} after={after} />
            </div>
          </div>
          <CompareNote mine={mindIndex(after) - mindIndex(before)} />
          <p className="text-[12px] leading-relaxed text-ink-3">
            이 기록은 내 작업실 워크북에 쌓여요. 기본은 나만 보기이고, 동의하면 이름 없이 웰니스 통계에 더해져요.
          </p>
          <div className="flex flex-wrap gap-2">
            {state.user && (
              <Link href="/demo/me" className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
                내 작업실로
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                dispatch({ type: "checkAgain" });
                go("intro");
              }}
              className="rounded-full border border-ink px-5 py-2.5 text-[14px]"
            >
              다시 해 보기
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Stepper({ current }: { current: Exclude<Step, "intro"> }) {
  const at = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label="마음 체크 단계">
      {STEPS.map((s, i) => (
        <li key={s.id} aria-current={i === at ? "step" : undefined} className="flex flex-col gap-1.5">
          <span className={`h-1 rounded-full ${i <= at ? "bg-ink" : "bg-raw-line"}`} />
          <span className={`text-[12px] ${i === at ? "font-semibold text-ink" : i < at ? "text-ink-2" : "text-ink-3"}`}>
            {i + 1} {s.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function MoodSlider({ scale, value, onChange }: { scale: MoodScale; value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="rounded-[16px] border border-raw-line bg-paper/70 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[15px] font-medium">
          {scale.label}
        </label>
        <output htmlFor={id} className="text-[28px] leading-none font-semibold tabular-nums">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${value}점 (0 ${scale.low}, 10 ${scale.high})`}
        className="mt-3 h-8 w-full cursor-pointer accent-jjok"
      />
      <div className="mt-1 flex justify-between text-[12px] text-ink-3">
        <span>0 {scale.low}</span>
        <span>{scale.high} 10</span>
      </div>
    </div>
  );
}

/** 다른 손님들(WELLNESS 샘플)과 나란히 보여 줘요 */
function CompareNote({ mine }: { mine: number }) {
  const b = mindIndex(sampleBefore());
  const a = mindIndex(sampleAfter());
  return (
    <Link
      href="/demo/wellness"
      className="flex items-center justify-between gap-4 rounded-[16px] border border-raw-line px-4 py-3.5 hover:border-ink-3"
    >
      <span className="text-[14px] break-keep">
        <span className="block font-medium">
          다른 손님 {WELLNESS_SAMPLE.participants}명은 평균 {b} → {a}, {a - b}점 좋아졌어요
        </span>
        <span className="block text-[12px] text-ink-3">
          나는 {deltaWord(mine)} · WELLNESS에서 전체 보기 <span className="whitespace-nowrap">(가상 수치)</span>
        </span>
      </span>
      <span aria-hidden="true" className="text-ink-3">
        →
      </span>
    </Link>
  );
}
