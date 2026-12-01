import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { DEMO_STORIES } from "@/lib/demo/data";

export const metadata: Metadata = { title: "브랜드 이야기" };

/** STORY · 브랜드 레터. 새 작업 · 새 기법 · 행사 · 일상 · 제주의 계절 */
export default function StoryPage() {
  const [first, ...rest] = DEMO_STORIES;
  return (
    <div className="flex flex-col gap-10">
      <PageTitle eyebrow="Story · Brand letter" title="브랜드 이야기" desc="새 작업과 기법, 행사, 소소한 일상과 제주의 계절을 전해요." />

      <Link href={`/demo/story/${first.id}`} className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <PhotoSlot swatch={first.swatch} src={first.photo} alt={first.title} sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[16/10]" />
        <div>
          <Tag>{first.category}</Tag>
          <h2 className="mt-3 font-serif text-[28px] leading-tight font-semibold">{first.title}</h2>
          <p className="mt-2 text-[15px] text-ink-2">{first.summary}</p>
          <p className="mt-3 text-[13px] text-ink-3">{first.date}</p>
        </div>
      </Link>

      <div className="grid gap-6 border-t border-raw-line pt-8 sm:grid-cols-2">
        {rest.map((s) => (
          <Link key={s.id} href={`/demo/story/${s.id}`} className="flex flex-col gap-3">
            <PhotoSlot swatch={s.swatch} src={s.photo} alt={s.title} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" />
            <Tag>{s.category}</Tag>
            <h3 className="font-serif text-[20px] leading-snug font-semibold">{s.title}</h3>
            <p className="text-[14px] text-ink-2">{s.summary}</p>
            <p className="text-[12px] text-ink-3">{s.date}</p>
          </Link>
        ))}
      </div>

      <p className="text-[12px] text-ink-3">예시 글은 지금 홈페이지 WITH 탭의 실제 작업을 옮겨 묶었어요. 본문은 대표님 글로 바꿔요.</p>
    </div>
  );
}
