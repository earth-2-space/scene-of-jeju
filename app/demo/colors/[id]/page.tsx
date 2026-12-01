import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CardDetail } from "@/components/demo/card-detail";
import { DEMO_CARDS, getCard } from "@/lib/demo/data";

type Params = PageProps<"/demo/colors/[id]">["params"];

export function generateStaticParams() {
  return DEMO_CARDS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/demo/colors/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getCard(id)?.nameKo ?? "자연도감" };
}

// 주소의 id를 읽는 부분은 Suspense 안에 둬요(즉시 이동을 막지 않게)
export default function CardPage({ params }: PageProps<"/demo/colors/[id]">) {
  return (
    <Suspense fallback={<p className="text-[14px] text-ink-3">불러오는 중…</p>}>
      <Card params={params} />
    </Suspense>
  );
}

async function Card({ params }: { params: Params }) {
  const { id } = await params;
  const card = getCard(id);
  if (!card) notFound();
  return <CardDetail id={card.id} />;
}
