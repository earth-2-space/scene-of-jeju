import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SceneDetail } from "@/components/demo/scene-detail";
import { DEMO_SCENES, getScene } from "@/lib/demo/data";

type Params = PageProps<"/demo/scenes/[id]">["params"];

export function generateStaticParams() {
  return DEMO_SCENES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/demo/scenes/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getScene(id)?.title ?? "장면" };
}

// 주소의 id를 읽는 부분은 Suspense 안에 둬요(즉시 이동을 막지 않게)
export default function SceneDetailPage({ params }: PageProps<"/demo/scenes/[id]">) {
  return (
    <Suspense fallback={<p className="text-[14px] text-ink-3">불러오는 중…</p>}>
      <Scene params={params} />
    </Suspense>
  );
}

async function Scene({ params }: { params: Params }) {
  const { id } = await params;
  const scene = getScene(id);
  if (!scene) notFound();
  return <SceneDetail id={scene.id} />;
}
