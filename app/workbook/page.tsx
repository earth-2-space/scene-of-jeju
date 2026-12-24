import type { Metadata } from "next";
import { Workbook } from "@/components/workbook/workbook";

// 시연용 디지털 장면집. 로그인 없이 열리고 서버·DB를 쓰지 않아요.
export const metadata: Metadata = {
  title: "SCENE BOOK · Scene of Jeju",
  description: "오늘, 당신의 장면으로 채워지는 책",
  robots: { index: false, follow: false },
};

export default function WorkbookPage() {
  return <Workbook />;
}
