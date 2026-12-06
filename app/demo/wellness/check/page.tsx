import type { Metadata } from "next";
import { Crumbs } from "@/components/demo/detail-nav";
import { MoodCheckFlow } from "@/components/demo/mood-check";
import { PageTitle } from "@/components/demo/ui";

export const metadata: Metadata = { title: "오늘의 마음 체크" };

/** 워크북 · 마음 체크: 물들이기 전과 끝난 뒤를 같은 문항으로 재고, 변화를 바로 보여 줘요 */
export default function MoodCheckPage() {
  return (
    <>
      <div className="mb-6 hidden lg:block">
        <Crumbs parent="/demo/wellness" current="오늘의 마음 체크" />
      </div>
      <PageTitle eyebrow="Workbook · Mind check" title="오늘의 마음 체크" desc="치유 기록 · 물들이기 전과 끝난 뒤의 마음을 같은 문항으로 재요." />
      <MoodCheckFlow />
    </>
  );
}
