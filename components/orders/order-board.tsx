"use client";

import { useCallback, useEffect, useState } from "react";
import { listPlateOrdersAction, setPlateOrderStatusAction } from "@/app/admin/orders/actions";
import { PageTop } from "@/components/admin/page-top";
import { addDays, koMonthDay, koWeekday, relativeDayLabel } from "@/lib/dates";
import type { PlateOrder, PlateOrderStatus } from "@/lib/plate";
import { ORDERS_EVENT } from "@/lib/orders-event";
import { useToday } from "@/lib/use-today";

/* 주문: /plate 메뉴판에서 들어온 JEJU PLATE 주문. 10초마다(그리고 창으로 돌아올 때) 다시 읽어요. */

const INTERVAL = 10_000;

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Seoul" });

/** 준비할 것을 종류별로 세요: [["팬지 프룻티 HOT", 2], …] */
function tally(orders: PlateOrder[], of: (o: PlateOrder) => string | null) {
  const counts = new Map<string, number>();
  for (const o of orders) {
    const k = of(o);
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return [...counts];
}

export function OrderBoard() {
  const today = useToday();
  // 고른 날이 없으면 오늘. 자정을 넘기면 함께 넘어가요
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;

  return (
    <main className="flex flex-col gap-6 px-4 pt-6 pb-16 sm:px-8">
      <PageTop
        title="주문"
        caption="JEJU PLATE 메뉴판에서 손님이 보낸 주문 · 10초마다 새로 읽어요"
        actions={
          <a href="/plate" target="_blank" rel="noreferrer" className="btn">
            메뉴판 열기
          </a>
        }
      />
      {date && today && (
        <>
          <div className="flex items-center gap-2">
            <button type="button" className="btn" aria-label="전날" onClick={() => setPicked(addDays(date, -1))}>
              ‹
            </button>
            <span className="min-w-[130px] text-center text-[15px] font-semibold">
              {koMonthDay(date)} ({koWeekday(date)})
              {relativeDayLabel(date, today) && <span className="font-medium text-ink-3"> {relativeDayLabel(date, today)}</span>}
            </span>
            <button type="button" className="btn" aria-label="다음 날" disabled={date >= today} onClick={() => setPicked(addDays(date, 1) >= today ? null : addDays(date, 1))}>
              ›
            </button>
            {date !== today && (
              <button type="button" className="btn" onClick={() => setPicked(null)}>
                오늘
              </button>
            )}
          </div>
          <Day key={date} date={date} />
        </>
      )}
    </main>
  );
}

function Day({ date }: { date: string }) {
  const [orders, setOrders] = useState<PlateOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await listPlateOrdersAction(date);
      if ("error" in res) return setError(res.error);
      setOrders(res.data);
      setError(null);
      window.dispatchEvent(new Event(ORDERS_EVENT));
    } catch {
      setError("주문을 새로 읽지 못했어요. 인터넷 연결을 확인해 주세요.");
    }
  }, [date]);

  useEffect(() => {
    const tick = () => {
      if (!document.hidden) void load();
    };
    tick();
    const id = setInterval(tick, INTERVAL);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  async function setStatus(id: string, status: PlateOrderStatus) {
    setBusy(id);
    try {
      const res = await setPlateOrderStatusAction(id, status);
      if ("error" in res) setError(res.error);
      else await load();
    } catch {
      setError("바꾸지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusy(null);
    }
  }

  const waiting = orders?.filter((o) => o.status === "new") ?? [];
  // 끝난 주문은 최근 것부터
  const closed = orders?.filter((o) => o.status !== "new").reverse() ?? [];
  const prep = [
    ...tally(waiting, (o) => `${o.tea} ${o.temp}`),
    ...tally(waiting, (o) => `${o.cake} 케이크`),
    ...tally(waiting, (o) => (o.postcard === "YES" ? "엽서" : null)),
  ];

  return (
    <>
      {error && (
        <p role="alert" className="rounded-md border border-line bg-sheet px-3 py-2 text-[13px] text-ink-2">
          {error}
        </p>
      )}
      {!orders ? (
        !error && <p className="hint">불러오는 중…</p>
      ) : (
        <>
          <section aria-labelledby="orders-new" className="flex flex-col gap-3">
            <h2 id="orders-new" className="text-[16px] font-semibold">
              새 주문 <span className="text-jjok">{waiting.length}</span>
            </h2>
            {prep.length > 0 && (
              <p className="flex flex-wrap gap-1.5" aria-label="준비할 것">
                {prep.map(([name, n]) => (
                  <span key={name} className="rounded-md bg-sheet-2 px-2.5 py-1 text-[13px] text-ink-2">
                    {name} <b className="font-semibold text-ink">{n}</b>
                  </span>
                ))}
              </p>
            )}
            {waiting.length === 0 && (
              <p className="rounded-lg border border-dashed border-line px-4 py-6 text-[14px] text-ink-2">
                기다리는 주문이 없어요.
              </p>
            )}
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {waiting.map((o) => (
                <li key={o.id} className="flex flex-col gap-3 rounded-lg border border-line p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="min-w-0 text-[18px] font-semibold break-words">{o.name}</h3>
                    <span className="shrink-0 text-[13px] text-ink-3">{time(o.createdAt)}</span>
                  </div>
                  <dl className="grid grid-cols-[48px_1fr] gap-y-1 text-[15px]">
                    <dt className="text-ink-3">차</dt>
                    <dd className="font-medium">
                      {o.tea} · {o.temp}
                    </dd>
                    <dt className="text-ink-3">케이크</dt>
                    <dd className="font-medium">{o.cake}</dd>
                    <dt className="text-ink-3">엽서</dt>
                    <dd className="font-medium">{o.postcard}</dd>
                  </dl>
                  <div className="mt-auto flex gap-2">
                    <button type="button" className="btn btn-jjok flex-1" disabled={busy === o.id} onClick={() => setStatus(o.id, "done")}>
                      내드렸어요
                    </button>
                    <button type="button" className="btn" disabled={busy === o.id} onClick={() => setStatus(o.id, "canceled")}>
                      취소
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {closed.length > 0 && (
            <section aria-labelledby="orders-closed" className="flex flex-col gap-2">
              <h2 id="orders-closed" className="text-[16px] font-semibold">
                지난 주문 <span className="text-ink-3">{closed.length}</span>
              </h2>
              <ul className="divide-y divide-line-2 border-y border-line">
                {closed.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-[14px]">
                    <span className="text-[13px] text-ink-3">{time(o.createdAt)}</span>
                    <span className="font-semibold">{o.name}</span>
                    <span className={`text-ink-2 ${o.status === "canceled" ? "line-through" : ""}`}>
                      {o.tea} {o.temp} · {o.cake} · 엽서 {o.postcard}
                    </span>
                    <span className="ml-auto flex items-center gap-2 text-[13px] text-ink-3">
                      {o.status === "done" ? "내드림" : "취소"}
                      <button type="button" className="btn" disabled={busy === o.id} onClick={() => setStatus(o.id, "new")}>
                        되돌리기
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
