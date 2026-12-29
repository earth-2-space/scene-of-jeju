"use server";

import * as orders from "@/lib/db/plate-orders";
import type { PlateOrder, PlateOrderStatus } from "@/lib/plate";
import { requireAdmin } from "@/lib/session";

/* 주문 탭 서버 액션. 로그인 확인 후 lib/db/plate-orders에 넘겨요. */

export type Result<T> = { data: T } | { error: string };

async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    await requireAdmin();
    return { data: await fn() };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "처리하지 못했어요." };
  }
}

export async function listPlateOrdersAction(date: string): Promise<Result<PlateOrder[]>> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return { error: "날짜가 올바르지 않아요." };
  return run(() => orders.listPlateOrders(date));
}

export async function newPlateOrderCountAction(): Promise<Result<number>> {
  return run(() => orders.newPlateOrderCount());
}

export async function setPlateOrderStatusAction(id: string, status: PlateOrderStatus): Promise<Result<void>> {
  if (!["new", "done", "canceled"].includes(status)) return { error: "상태가 올바르지 않아요." };
  return run(() => orders.setPlateOrderStatus(String(id), status));
}
