"use client";

import { useState } from "react";
import { DEMO_PRICE, DEMO_PRICE_USD } from "@/lib/demo/data";
import type { PayMethod } from "@/lib/demo/state";
import { formatWon } from "@/lib/rituals";
import { Modal, ModalHeader } from "./modal";

const METHODS: { id: PayMethod; title: string; sub: string; amount: string }[] = [
  { id: "toss", title: "토스페이먼츠", sub: "국내 카드 · 토스페이 · 계좌이체", amount: formatWon(DEMO_PRICE) },
  { id: "paypal", title: "PayPal", sub: "해외 카드 · 해외 손님", amount: `US$${DEMO_PRICE_USD}` },
];

/**
 * 결제 팝업(시연). 결제 API는 붙이지 않고, 수단을 고르고 누르면 잠깐 진행 중을 보여 준 뒤 완료로 넘어가요.
 */
export function PayDialog({
  open,
  onClose,
  summary,
  onPaid,
}: {
  open: boolean;
  onClose: () => void;
  summary: string;
  onPaid: (method: PayMethod) => void;
}) {
  const [method, setMethod] = useState<PayMethod>("toss");
  const [paying, setPaying] = useState(false);
  const chosen = METHODS.find((m) => m.id === method)!;

  function pay() {
    setPaying(true);
    window.setTimeout(() => {
      setPaying(false);
      onPaid(method);
    }, 1400);
  }

  return (
    <Modal open={open} onClose={paying ? () => {} : onClose} label="결제">
      <ModalHeader title="결제하기" sub={summary} onClose={onClose} />
      {paying ? (
        <div className="flex flex-col items-center gap-4 px-6 pt-8 pb-12 text-center" role="status">
          <span className="size-9 animate-spin rounded-full border-2 border-raw-line border-t-ink" aria-hidden="true" />
          <p className="text-[15px] font-medium">{chosen.title} 결제를 진행하고 있어요</p>
          <p className="text-[12px] text-ink-3">시연 화면이라 실제로 돈이 나가지 않아요</p>
        </div>
      ) : (
        <>
          <fieldset className="flex flex-col gap-2.5 px-6 pt-3">
            <legend className="sr-only">결제 수단</legend>
            {METHODS.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3.5 ${
                  method === m.id ? "border-ink bg-paper" : "border-raw-line"
                }`}
              >
                <input
                  type="radio"
                  name="pay-method"
                  value={m.id}
                  checked={method === m.id}
                  onChange={() => setMethod(m.id)}
                  className="size-4 accent-ink"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{m.title}</span>
                  <span className="block text-[12px] text-ink-3">{m.sub}</span>
                </span>
                <span className="text-[15px] font-medium">{m.amount}</span>
              </label>
            ))}
          </fieldset>
          <div className="px-6 pt-5 pb-6">
            <button type="button" onClick={pay} className="h-12 w-full rounded-full bg-ink text-[15px] font-medium text-raw">
              {chosen.amount} 결제하기
            </button>
            <p className="mt-3 text-center text-[12px] text-ink-3">테스트 화면 · 결제 연동은 2월에 붙여요</p>
          </div>
        </>
      )}
    </Modal>
  );
}
