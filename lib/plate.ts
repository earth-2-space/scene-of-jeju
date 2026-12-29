/** JEJU PLATE 메뉴판(/plate)의 항목. 메뉴가 바뀌면 여기 options만 고치면 돼요. */
export const TEMPS = ["HOT", "ICE"];
export const NOTICE = "1인 1플레이트 · 1인 1창으로 제공됩니다";

export const SECTIONS = [
  {
    key: "tea",
    no: "01",
    title: "TEA",
    ko: "차",
    options: ["팬지 프룻티", "히비스커스 프룻티", "메리골드 프룻티", "맨드라미 프룻티", "규래차 (Tangerine)"],
  },
  { key: "cake", no: "02", title: "POUND CAKE", ko: "파운드 케이크", options: ["말차", "당근"] },
  { key: "postcard", no: "03", title: "POSTCARD", ko: "엽서", options: ["YES", "NO"] },
] as const;

export const NAME_MAX = 20;

export type PlatePicks = { tea: string; temp: string; cake: string; postcard: string };

export type PlateOrderInput = PlatePicks & { id: string; name: string };

export type PlateOrderStatus = "new" | "done" | "canceled";

export type PlateOrder = PlateOrderInput & { status: PlateOrderStatus; createdAt: string };

/** 아직 고르지 않은(또는 메뉴에 없는) 항목 이름 */
export function missingPicks(p: Partial<PlatePicks>): string[] {
  const missing: string[] = [];
  for (const s of SECTIONS) {
    if (!(s.options as readonly string[]).includes(p[s.key] ?? "")) missing.push(s.ko);
    if (s.key === "tea" && !TEMPS.includes(p.temp ?? "")) missing.push("HOT / ICE");
  }
  return missing;
}
