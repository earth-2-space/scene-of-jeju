"use client";

import Link from "next/link";
import { useState } from "react";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { DEMO_CARDS, PAST_VISIT } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";

const KINDS = [
  { id: "all", label: "전체" },
  { id: "dye", label: "염료 · 001–014" },
  { id: "wild", label: "들풀 · 잡초탐험대" },
] as const;

/**
 * COLORS · 자연도감. 지금 홈페이지 COLORS 탭의 재료 14가지에, 손님이 만난 들풀을 더해 카드로 모아요.
 * 카드 모양은 시안 피드백 뒤에 정해요(지금은 자리만).
 */
export default function ColorsPage() {
  const { state } = useDemo();
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("all");
  const collected = new Set(state.user ? PAST_VISIT.nature : []);
  const cards = DEMO_CARDS.filter((c) => kind === "all" || c.kind === kind);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        eyebrow="Colors · Nature guide"
        title="자연도감"
        desc="색을 품은 자연을 카드로 모아요. 수업에서 만난 자연은 내 도감에 자동으로 모여요."
      />

      <div className="flex flex-wrap items-center gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kind === k.id}
            onClick={() => setKind(k.id)}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] ${
              kind === k.id ? "border-ink bg-ink text-raw" : "border-raw-line text-ink-2 hover:border-ink-3"
            }`}
          >
            {k.label}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-ink-3">
          {state.user ? `내가 모은 카드 ${collected.size} / ${DEMO_CARDS.length}` : "로그인하면 내가 모은 카드가 표시돼요"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => {
          const mine = collected.has(c.id);
          return (
            <Link
              key={c.id}
              href={`/demo/colors/${c.id}`}
              className={`group flex flex-col gap-2 rounded-[16px] border bg-paper/70 p-3 ${mine ? "border-ink" : "border-raw-line"}`}
            >
              <PhotoSlot
                swatch={c.swatch}
                src={c.image}
                alt={`${c.no} ${c.nameEn}`}
                label=""
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                className="aspect-[2/3]"
              >
                {/* COLORS 타일에는 번호·이름이 이미 새겨져 있어서, 사진이 없을 때만 번호를 얹어요 */}
                {!c.image && <span className="absolute top-2 right-2.5 font-serif text-[13px] text-raw/90">{c.no}</span>}
                {mine && (
                  <span className="absolute top-2 left-2">
                    <Tag tone="ink">모음</Tag>
                  </span>
                )}
              </PhotoSlot>
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold">{c.nameKo}</span>
                <span className="truncate font-serif text-[12px] text-ink-3">{c.nameEn}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <p className="rounded-[14px] border border-dashed border-raw-line px-4 py-3 text-[12px] text-ink-3">
        카드 앞면은 지금 홈페이지 COLORS 타일, 뒷면은 원료카드 구성을 따랐어요. 들풀 카드는 사진이 생기면 같은 모양으로 채워요. 식물 · 계절 ·
        온도 · 지역 · 매염 · 원단 기록이 쌓이면 나중에 염색 결과를 미리 보는 데 쓸 수 있어요.
      </p>
    </div>
  );
}
