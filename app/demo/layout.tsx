import type { Metadata } from "next";
import { DemoShell } from "@/components/demo/shell";
import { DemoProvider } from "@/lib/demo/state";

// 12/9 실사 시연용 손님 웹앱. 로그인 없이 열리고, 서버·DB 없이 lib/demo/data.ts만 읽어요.
export const metadata: Metadata = {
  title: { default: "Scene of Jeju · 시연", template: "%s · Scene of Jeju 시연" },
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: LayoutProps<"/demo">) {
  return (
    <DemoProvider>
      <DemoShell>{children}</DemoShell>
    </DemoProvider>
  );
}
