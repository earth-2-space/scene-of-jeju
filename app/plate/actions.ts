"use server";

import { addPlateOrder } from "@/lib/db/plate-orders";
import { missingPicks, NAME_MAX, type PlateOrderInput } from "@/lib/plate";

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/*
 * 손님 주문 받기. 로그인 없이 부르는 액션이라 값을 하나씩 확인하고,
 * DB 오류 내용은 손님에게 보여주지 않고 서버 로그에만 남겨요.
 */
export async function sendPlateOrderAction(input: PlateOrderInput): Promise<{ ok: true } | { error: string }> {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const order: PlateOrderInput = {
    id: text(input?.id),
    name: text(input?.name),
    tea: text(input?.tea),
    temp: text(input?.temp),
    cake: text(input?.cake),
    postcard: text(input?.postcard),
  };
  if (!order.name || order.name.length > NAME_MAX) return { error: `이름을 ${NAME_MAX}자 안으로 적어 주세요.` };
  const missing = missingPicks(order);
  if (missing.length) return { error: `${missing.join(", ")}를 다시 골라 주세요.` };
  if (!UUID.test(order.id)) return { error: "화면을 새로고침한 뒤 다시 보내 주세요." };

  try {
    await addPlateOrder(order);
    return { ok: true };
  } catch (e) {
    console.error("[plate-order]", e);
    return { error: "주문을 보내지 못했어요. 다시 눌러 보고, 계속 안 되면 직원에게 말씀해 주세요." };
  }
}
