"use client";

import Link from "next/link";
import { useState } from "react";
import { DEMO_SCENES, getCard, getScene, ritualName } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { Crumbs, PrevNext, neighbors } from "./detail-nav";
import { PhotoSlot, Tag } from "./ui";

/** 작품 상세: 탄생기록서 내용 + 좋아요 · 댓글(시연) */
export function SceneDetail({ id }: { id: string }) {
  const s = getScene(id)!;
  const { state, dispatch, requireLogin } = useDemo();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  if (s.mine && state.publish !== "public") {
    return (
      <div className="mx-auto flex max-w-[440px] flex-col items-center gap-4 py-16 text-center">
        <Crumbs parent="/demo/scenes" current={s.title} />
        <Tag>나만 보기</Tag>
        <p className="text-[15px] text-ink-2">아직 전시실에 걸리지 않은 작품이에요.</p>
        <Link href="/demo/me" className="rounded-full border border-ink px-5 py-2.5 text-[14px] font-medium">
          내 작업실에서 공개 신청하기
        </Link>
      </div>
    );
  }

  // 지금 목록에 보이는 작품 안에서 앞뒤를 찾아요(공개 전 내 작품은 빼고)
  const visible = DEMO_SCENES.filter((x) => !x.mine || state.publish === "public");
  const around = neighbors(visible, visible.findIndex((x) => x.id === s.id), (x, caption) => ({
    href: `/demo/scenes/${x.id}`,
    caption,
    label: x.title,
  }));
  const liked = !!state.liked[s.id];
  const comments = [...s.comments, ...(state.comments[s.id] ?? [])];
  const rows: [string, string][] = [
    ["지은 이", s.author],
    ["탄생일", s.date],
    ["리추얼", ritualName(s.ritualId)],
    ["아이템", s.item],
    ["소재", s.fabric],
    ["매염", s.mordant],
    ["날씨", s.weather],
  ];

  function submit() {
    if (!text.trim()) {
      setError("댓글을 먼저 적어 주세요.");
      return;
    }
    requireLogin(() => {
      dispatch({ type: "comment", id: s.id, text: text.trim() });
      setText("");
    });
  }

  return (
    <div className="flex flex-col gap-10">
      <Crumbs parent="/demo/scenes" current={`No. ${s.no} · ${s.title}`} />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <PhotoSlot swatch={s.swatch} src={s.photo} fit={s.cutout ? "contain" : "cover"} alt={s.title} eager sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5]" />

        <div>
          <p className="font-serif text-[13px] tracking-[0.14em] text-ink-3">No. {s.no}</p>
          <h1 className="mt-2 font-serif text-[34px] leading-tight font-semibold">{s.title}</h1>
          <p className="mt-3 font-serif text-[18px] text-ink-2">“{s.line}”</p>

          <dl className="mt-8 grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 border-t border-raw-line pt-5 text-[14px]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-3">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <dt className="text-ink-3">그날의 자연</dt>
            <dd className="flex flex-wrap gap-1.5">
              {s.nature.map((n) => {
                const c = getCard(n);
                return c ? (
                  <Link key={n} href={`/demo/colors/${n}`} className="underline underline-offset-4">
                    {c.nameKo}
                  </Link>
                ) : null;
              })}
            </dd>
          </dl>

          <button
            type="button"
            aria-pressed={liked}
            onClick={() => requireLogin(() => dispatch({ type: "like", id: s.id }))}
            className={`mt-8 rounded-full border px-5 py-2.5 text-[14px] font-medium ${liked ? "border-ink bg-ink text-raw" : "border-ink"}`}
          >
            ♥ {s.likes + (liked ? 1 : 0)}
          </button>
        </div>
      </div>

      <section aria-labelledby="comments-title" className="max-w-[720px]">
        <h2 id="comments-title" className="text-[16px] font-semibold">
          댓글 {comments.length}
        </h2>
        <ul className="mt-3 flex flex-col divide-y divide-raw-line border-y border-raw-line">
          {comments.length === 0 && <li className="py-4 text-[14px] text-ink-3">첫 댓글을 남겨 주세요.</li>}
          {comments.map((c, i) => (
            <li key={i} className="flex gap-3 py-3 text-[14px]">
              <span className="shrink-0 font-medium">{c.author}</span>
              <span className="text-ink-2">{c.text}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor="comment">
            댓글
          </label>
          <input
            id="comment"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError("");
            }}
            placeholder="작품에 대한 이야기를 남겨요"
            className="h-11 min-w-0 flex-1 rounded-full border border-raw-line bg-paper px-4 text-[16px] outline-none focus:border-ink sm:text-[14px]"
          />
          <button type="button" onClick={submit} className="rounded-full bg-ink px-5 text-[14px] font-medium text-raw">
            남기기
          </button>
        </div>
        {error && <p className="mt-2 text-[13px] text-[#a23a2c]">{error}</p>}
      </section>

      <PrevNext parent="/demo/scenes" {...around} />
    </div>
  );
}
