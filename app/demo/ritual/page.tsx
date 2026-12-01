import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/demo/booking-flow";
import { PageTitle } from "@/components/demo/ui";

export const metadata: Metadata = { title: "리추얼 예약" };

export default function RitualPage() {
  return (
    <>
      <PageTitle eyebrow="Ritual · Booking" title="리추얼 예약" desc="리추얼과 회차를 고르고, 간편 가입 뒤 바로 결제해요." />
      {/* 홈에서 고른 리추얼(?r=)을 읽어서 Suspense 안에 둬요 */}
      <Suspense fallback={<p className="text-[14px] text-ink-3">불러오는 중…</p>}>
        <BookingFlow />
      </Suspense>
    </>
  );
}
