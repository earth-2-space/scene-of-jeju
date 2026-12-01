import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Crumbs, PrevNext, neighbors } from "@/components/demo/detail-nav";
import { PhotoSlot, Tag } from "@/components/demo/ui";
import { DEMO_STORIES, getStory } from "@/lib/demo/data";

type Params = PageProps<"/demo/story/[id]">["params"];

export function generateStaticParams() {
  return DEMO_STORIES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/demo/story/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getStory(id)?.title ?? "브랜드 이야기" };
}

// 주소의 id를 읽는 부분은 Suspense 안에 둬요(즉시 이동을 막지 않게)
export default function StoryDetailPage({ params }: PageProps<"/demo/story/[id]">) {
  return (
    <article className="mx-auto flex max-w-[720px] flex-col gap-8">
      <Suspense fallback={<p className="text-[14px] text-ink-3">불러오는 중…</p>}>
        <Story params={params} />
      </Suspense>
    </article>
  );
}

async function Story({ params }: { params: Params }) {
  const { id } = await params;
  const s = getStory(id);
  if (!s) notFound();
  const around = neighbors(DEMO_STORIES, DEMO_STORIES.indexOf(s), (x, caption) => ({
    href: `/demo/story/${x.id}`,
    caption,
    label: x.title,
  }));

  return (
    <>
      <Crumbs parent="/demo/story" current={s.title} />
      <header>
        <Tag>{s.category}</Tag>
        <h1 className="mt-3 font-serif text-[32px] leading-tight font-semibold sm:text-[40px]">{s.title}</h1>
        <p className="mt-2 text-[13px] text-ink-3">{s.date} · 씬오브제주</p>
      </header>
      <PhotoSlot swatch={s.swatch} src={s.photo} alt={s.title} sizes="720px" className="aspect-[16/10]" />
      <div className="flex flex-col gap-4 text-[16px] leading-[1.85] text-ink-2">
        {s.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <PrevNext parent="/demo/story" {...around} />
    </>
  );
}
