"use client";

import Link from "next/link";
import { useState } from "react";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { DEMO_SCENES, SCENES_COPY } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { getRitual } from "@/lib/rituals";

const FILTERS = [
  { id: "all", label: "전체" },
  { id: "plant", label: "식물" },
  { id: "blue", label: "블루" },
] as const;

/** SCENES 온라인 전시실: 손님이 허락하고 대표가 승인한 작품만 걸려요 */
export default function ScenesPage() {
  const { state } = useDemo();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const visible = DEMO_SCENES.filter((s) => !s.mine || state.publish === "public").filter(
    (s) => filter === "all" || getRitual(s.ritualId)?.family === filter,
  );
  const pick = DEMO_SCENES.find((s) => s.pick)!;

  return (
    <div className="flex flex-col gap-10">
      <PageTitle eyebrow="Scenes · Online gallery" title="장면들" desc={SCENES_COPY.lines.join(" ")} />

      <Link href={`/demo/scenes/${pick.id}`} className="grid overflow-hidden rounded-[22px] border border-raw-line bg-paper/70 sm:grid-cols-[1fr_1.2fr]">
        <PhotoSlot
          swatch={pick.swatch}
          src={pick.photo}
          fit={pick.cutout ? "contain" : "cover"}
          label=""
          sizes="(min-width: 640px) 45vw, 100vw"
          className="aspect-[4/3] rounded-none sm:aspect-auto sm:min-h-[260px]"
        />
        <div className="flex flex-col justify-center gap-3 p-6 sm:p-8">
          <Tag tone="jjok">12월 · 이달의 장면</Tag>
          <h2 className="font-serif text-[28px] leading-tight font-semibold">{pick.title}</h2>
          <p className="font-serif text-[16px] text-ink-2">“{pick.line}”</p>
          <p className="text-[13px] text-ink-3">
            No. {pick.no} · {pick.author} · ♥ {pick.likes}
          </p>
        </div>
      </Link>

      <div>
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="리추얼로 거르기">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] ${
                filter === f.id ? "border-ink bg-ink text-raw" : "border-raw-line text-ink-2 hover:border-ink-3"
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="ml-auto text-[13px] text-ink-3">{visible.length}개의 장면</span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
          {visible.map((s) => {
            const likes = s.likes + (state.liked[s.id] ? 1 : 0);
            const comments = s.comments.length + (state.comments[s.id]?.length ?? 0);
            return (
              <Link key={s.id} href={`/demo/scenes/${s.id}`} className="group flex flex-col gap-2.5">
                <PhotoSlot
                  swatch={s.swatch}
                  src={s.photo}
                  fit={s.cutout ? "contain" : "cover"}
                  alt={s.title}
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="aspect-[3/4] transition-transform group-hover:-translate-y-0.5"
                >
                  {s.mine && (
                    <span className="absolute top-2 left-2">
                      <Tag tone="ink">내 작품</Tag>
                    </span>
                  )}
                </PhotoSlot>
                <span className="text-[16px] font-semibold">{s.title}</span>
                <span className="text-[12px] text-ink-3">
                  No. {s.no} · {s.author}
                </span>
                <span className="text-[12px] text-ink-2">
                  ♥ {likes} · 댓글 {comments}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <p className="text-[12px] text-ink-3">
        이달의 장면 · 댓글은 시연용이에요. 3월 오픈에는 공개·승인부터 열고, 둘러보기·댓글은 그다음 단계로 제안해요.
      </p>
    </div>
  );
}
