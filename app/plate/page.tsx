import type { Metadata } from "next";
import { PlateMenu } from "@/components/plate/plate-menu";

// 카페 메뉴판 한 장. 링크만 있으면 로그인 없이 열리고, 보낸 주문은 어드민 주문 탭에 쌓여요.
const title = "JEJU PLATE · Scene of Jeju";
const description = "꽃과 귤로 우린 차 한 잔, 제주의 수호석 동자석을 빚은 케이크 한 조각.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, locale: "ko_KR", type: "website" },
  robots: { index: false, follow: false },
};

export default function PlatePage() {
  return <PlateMenu />;
}
