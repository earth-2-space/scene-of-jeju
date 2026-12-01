"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CAPACITY, DEMO_PRICE, DEMO_RITUALS, DEMO_SLOTS, ritualName, type DemoSlot } from "@/lib/demo/data";
import { useDemo, type PayMethod } from "@/lib/demo/state";
import { formatWon } from "@/lib/rituals";
import { PayDialog } from "./pay-dialog";
import { PhotoSlot, Tag } from "./ui";

/** 예약: 리추얼 → 날짜·회차 → (간편 가입) → 결제 팝업 → 완료 */
export function BookingFlow() {
  const params = useSearchParams();
  const { state, dispatch, requireLogin } = useDemo();
  const initial = DEMO_RITUALS.find((r) => r.id === params.get("r"))?.id ?? null;
  const [ritualId, setRitualId] = useState<string | null>(initial);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [pushOn, setPushOn] = useState(false);

  const slot = DEMO_SLOTS.find((s) => s.id === slotId);
  const ready = ritualId && slot;
  const summary = ready ? `${ritualName(ritualId)} · ${slot.date}(${slot.day}) ${slot.time} · 1명` : "";

  function paid(method: PayMethod) {
    if (!ritualId || !slot) return;
    setPayOpen(false);
    dispatch({
      type: "book",
      booking: {
        ritualId,
        slotId: slot.id,
        method,
        no: `R-26${slot.id.split("-")[0]}-${String(slot.booked + 1).padStart(3, "0")}`,
      },
    });
  }

  const done = state.booking;
  if (done) {
    const s = DEMO_SLOTS.find((x) => x.id === done.slotId)!;
    return (
      <section className="mx-auto flex max-w-[520px] flex-col items-center gap-5 text-center">
        <Tag tone="moss">예약 확정</Tag>
        <h1 className="font-serif text-[30px] leading-tight font-semibold">{state.user?.name}님, 예약이 확정됐어요</h1>
        <div className="w-full rounded-[18px] border border-raw-line bg-paper/70 p-5 text-left text-[14px]">
          <Row k="예약 번호" v={done.no} />
          <Row k="리추얼" v={ritualName(done.ritualId)} />
          <Row k="일시" v={`${s.date}(${s.day}) ${s.time} · 15분 전 도착`} />
          <Row k="결제" v={done.method === "toss" ? `토스페이먼츠 · ${formatWon(DEMO_PRICE)}` : "PayPal · US$38"} />
        </div>
        <label className="flex w-full items-center gap-3 rounded-[14px] border border-raw-line px-4 py-3 text-left">
          <input type="checkbox" checked={pushOn} onChange={(e) => setPushOn(e.target.checked)} className="size-4 accent-jjok" />
          <span className="text-[14px]">
            <span className="font-medium">알림 받기</span>
            <span className="block text-[12px] text-ink-3">
              {pushOn ? "전날 18시에 길·주차 안내를 보내 드려요" : "홈 화면에 추가하면 확정·전날 안내를 알림으로 받아요"}
            </span>
          </span>
        </label>
        <p className="text-[13px] text-ink-3">워크북은 현장 태블릿에서 이어 쓰고, 끝나면 내 작업실에 모여요.</p>
        <Link href="/demo/me" className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-raw">
          내 작업실로 가기
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-12">
      <div className="flex flex-col gap-12">
        <section aria-labelledby="pick-ritual">
          <StepTitle id="pick-ritual" n={1} title="리추얼 고르기" />
          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_RITUALS.map((r) => {
              const on = ritualId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setRitualId(r.id)}
                  className={`flex items-center gap-4 rounded-[16px] border p-3 text-left ${
                    on ? "border-ink bg-paper" : "border-raw-line hover:border-ink-3"
                  }`}
                >
                  <PhotoSlot swatch={r.swatch} src={r.photo} label="" sizes="80px" className="size-20 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold">{ritualName(r.id)}</span>
                    <span className="mt-1 line-clamp-2 block text-[12px] leading-relaxed text-ink-3">{r.summary}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="pick-slot">
          <StepTitle id="pick-slot" n={2} title="날짜 · 회차" note={`한 분씩 예약해요 · 한 회차 ${CAPACITY}명까지`} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DEMO_SLOTS.map((s) => (
              <SlotButton key={s.id} s={s} on={slotId === s.id} onPick={() => setSlotId(s.id)} />
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-[20px] border border-raw-line bg-paper/70 p-5 lg:sticky lg:top-24">
        <h2 className="text-[13px] font-medium text-ink-3">예약 내용</h2>
        <div className="mt-3 text-[14px]">
          <Row k="리추얼" v={ritualId ? ritualName(ritualId) : "고르는 중"} />
          <Row k="일시" v={slot ? `${slot.date}(${slot.day}) ${slot.time}` : "고르는 중"} />
          <Row k="인원" v="1명 (한 분 = 장면집 하나)" />
          <Row k="금액" v={formatWon(DEMO_PRICE)} />
        </div>
        <button
          type="button"
          disabled={!ready}
          onClick={() => requireLogin(() => setPayOpen(true))}
          className="mt-5 h-12 w-full rounded-full bg-ink text-[15px] font-medium text-raw disabled:opacity-40"
        >
          결제하기
        </button>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
          {state.user ? "로그인돼 있어요." : "간편 가입 뒤 바로 결제로 이어져요."} 확정되면 사전질문 링크를 보내 드려요.
        </p>
      </aside>

      <PayDialog open={payOpen} onClose={() => setPayOpen(false)} summary={summary} onPaid={paid} />
    </div>
  );
}

function StepTitle({ id, n, title, note }: { id: string; n: number; title: string; note?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 id={id} className="flex items-center gap-2 text-[18px] font-semibold">
        <span className="flex size-6 items-center justify-center rounded-full bg-ink text-[12px] text-raw">{n}</span>
        {title}
      </h2>
      {note && <span className="text-[13px] text-ink-3">{note}</span>}
    </div>
  );
}

function SlotButton({ s, on, onPick }: { s: DemoSlot; on: boolean; onPick: () => void }) {
  const left = CAPACITY - s.booked;
  const full = left <= 0;
  return (
    <button
      type="button"
      disabled={full}
      aria-pressed={on}
      onClick={onPick}
      className={`flex flex-col gap-1 rounded-[14px] border px-3 py-3 text-left disabled:cursor-not-allowed disabled:opacity-45 ${
        on ? "border-ink bg-paper" : "border-raw-line hover:border-ink-3"
      }`}
    >
      <span className="text-[13px] text-ink-2">
        {s.date}({s.day})
      </span>
      <span className="text-[17px] font-semibold">{s.time}</span>
      <span className={`text-[12px] ${full ? "text-ink-3" : "text-moss"}`}>{full ? "마감" : `${left}자리 남음 · ${s.booked}/${CAPACITY}`}</span>
    </button>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-raw-line/70 py-2 last:border-b-0">
      <span className="shrink-0 text-ink-3">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  );
}
