import "server-only";
import type { ISODate } from "@/lib/dates";
import type { PlateOrder, PlateOrderInput, PlateOrderStatus } from "@/lib/plate";
import { db } from "./supabase";

/* JEJU PLATE 주문(서버 전용). /plate에서 받아 어드민 주문 탭에서 봐요. */

type Row = Omit<PlateOrder, "createdAt"> & { created_at: string };

const COLUMNS = "id, name, tea, temp, cake, postcard, status, created_at";

const toOrder = ({ created_at, ...r }: Row): PlateOrder => ({ ...r, createdAt: created_at });

/** 로그인 없이 열린 화면이라, 짧은 시간에 너무 많이 들어오면 막아요 */
const BURST_WINDOW_MS = 10 * 60_000;
const BURST_MAX = 60;

function check(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.code === "PGRST205" || error.code === "42P01") {
    throw new Error("주문 테이블이 아직 없어요. Supabase에서 plate_orders 마이그레이션을 먼저 실행해 주세요.");
  }
  throw new Error(`DB 오류: ${error.message}`);
}

/** 제주 기준 하루의 시작과 끝 */
function dayRange(date: ISODate): [string, string] {
  const start = new Date(`${date}T00:00:00+09:00`).getTime();
  return [new Date(start).toISOString(), new Date(start + 86_400_000).toISOString()];
}

const todayInJeju = (): ISODate => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);

export async function addPlateOrder(o: PlateOrderInput): Promise<void> {
  const recent = await db()
    .from("plate_orders")
    .select("id", { count: "exact", head: true })
    .gte("created_at", new Date(Date.now() - BURST_WINDOW_MS).toISOString());
  check(recent.error);
  if ((recent.count ?? 0) >= BURST_MAX) throw new Error("짧은 시간에 주문이 너무 많이 들어왔어요.");

  const { error } = await db().from("plate_orders").upsert(o, { onConflict: "id", ignoreDuplicates: true });
  check(error);
}

export async function listPlateOrders(date: ISODate): Promise<PlateOrder[]> {
  const [from, to] = dayRange(date);
  const { data, error } = await db()
    .from("plate_orders")
    .select(COLUMNS)
    .gte("created_at", from)
    .lt("created_at", to)
    .order("created_at", { ascending: true })
    .returns<Row[]>();
  check(error);
  return (data ?? []).map(toOrder);
}

/** 왼쪽 메뉴 뱃지: 오늘 들어와 아직 내드리지 않은 주문 수 */
export async function newPlateOrderCount(): Promise<number> {
  const [from] = dayRange(todayInJeju());
  const { count, error } = await db()
    .from("plate_orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
    .gte("created_at", from);
  check(error);
  return count ?? 0;
}

export async function setPlateOrderStatus(id: string, status: PlateOrderStatus): Promise<void> {
  const { error } = await db()
    .from("plate_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  check(error);
}
