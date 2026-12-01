"use client";

import Link from "next/link";
import { JOURNEY } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { PhotoSlot } from "./ui";

/** 태그마다 조금씩 다르게 기울여 걸어요(집게를 축으로) */
const TILT = ["-2.5deg", "1.8deg", "-1.6deg", "2.4deg"];

/**
 * 홈 "한 장면이 태어나기까지": 고르기 → 물들이기 → 받기 → 걸기.
 * 스튜디오에서 작품을 나뭇가지에 집게로 걸어 두는 모습을 빌려, 실 한 가닥에 사진 태그 네 장을 순서대로 걸었어요.
 * 실은 태그마다 한 구간씩 그려서 이어 붙여요(폭이 바뀌어도, 모바일에서 옆으로 넘겨도 이어져 보여요).
 */
export function Journey() {
  const { t } = useDemo();

  return (
    <section aria-labelledby="journey-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 id="journey-title" className="font-serif text-[24px] leading-tight font-semibold sm:text-[28px]">
          {t.journeyTitle}
        </h2>
        <p className="text-[14px] text-ink-2">{t.journeySub}</p>
      </div>

      <ol className="-mx-4 flex snap-x snap-mandatory overflow-x-auto px-4 pb-8 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 sm:pb-4">
        {t.journey.map((step, i) => (
          <li key={step.title} className="relative w-[68%] shrink-0 snap-center px-2.5 sm:w-auto sm:px-3">
            {/* 실 한 구간: 가운데가 처져요. 양 끝 못에 걸려 다음 구간과 이어져요 */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 24"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-0 h-6 w-full text-ink-3"
            >
              <path d="M0 3 Q50 27 100 3" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
            {i === 0 && <Nail className="left-0 -translate-x-1/2" />}
            <Nail className="right-0 translate-x-1/2" />

            <Link
              href={JOURNEY[i].href}
              style={{ rotate: TILT[i] }}
              className="group relative mt-[15px] block origin-top transition-[rotate,translate] duration-500 ease-out hover:-translate-y-1 hover:rotate-0! focus-visible:rotate-0!"
            >
              <Clip />
              <div className="rounded-[6px] border border-raw-line bg-[#fbfaf7] p-2.5 pt-4 pb-4 shadow-[0_14px_28px_-20px_rgb(38_37_33/0.5)]">
                <PhotoSlot
                  swatch={["#e8e3d8", "#d9d2c4"]}
                  src={JOURNEY[i].photo}
                  label=""
                  sizes="(min-width: 640px) 25vw, 68vw"
                  className="aspect-[4/5] rounded-[3px]"
                />
                <div className="mt-3 flex items-baseline gap-2 px-1">
                  <span className="font-serif text-[13px] tracking-[0.12em] text-ink-3 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[17px] font-semibold">{step.title}</span>
                </div>
                <p className="mt-1 px-1 text-[13px] leading-relaxed text-ink-2">{step.desc}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** 실을 거는 작은 못 */
function Nail({ className }: { className: string }) {
  return <span aria-hidden="true" className={`absolute top-[3px] size-[5px] rounded-full bg-ink-3 ${className}`} />;
}

/** 나무 집게: 태그 윗변 가운데를 실에 집어요 */
function Clip() {
  return (
    <span aria-hidden="true" className="absolute -top-[9px] left-1/2 z-10 flex -translate-x-1/2 gap-px">
      <span className="h-[22px] w-[5px] rounded-[2px] bg-[#b48e66]" />
      <span className="h-[22px] w-[5px] rounded-[2px] bg-[#a07a53]" />
    </span>
  );
}
