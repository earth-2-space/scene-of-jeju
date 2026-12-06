"use client";

import Link from "next/link";
import { PAST_VISIT } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { MindSummary } from "./wellness";

/**
 * WELLNESS 탭 · 내 기록. 오늘 체크했으면 오늘 것을, 로그인만 했으면 지난 방문을,
 * 아니면 체크해 보기와 가입을 보여 줘요. 내 기록은 나만 봐요.
 */
export function MyWellness() {
  const { state, requireLogin } = useDemo();
  const { before, after } = state.checkin;
  const today = before && after ? { before, after } : null;

  return (
    <section aria-labelledby="mine" className="flex flex-col gap-5 rounded-[20px] border border-ink bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="mine" className="text-[15px] font-semibold">
          내 기록
        </h2>
        <span className="text-[12px] text-ink-3">나만 보기</span>
      </div>

      {today ? (
        <>
          <p className="text-[13px] text-ink-3">오늘의 마음 체크</p>
          <MindSummary before={today.before} after={today.after} />
          <Actions primary={{ href: "/demo/wellness/check", label: "결과 자세히 보기" }} />
        </>
      ) : state.user ? (
        <>
          <p className="text-[13px] text-ink-3">
            지난 장면 · {PAST_VISIT.sceneName} ({PAST_VISIT.date})
          </p>
          <MindSummary before={PAST_VISIT.before} after={PAST_VISIT.after} />
          <Actions
            primary={{ href: "/demo/wellness/check", label: "오늘의 마음 체크 해 보기" }}
            secondary={{ href: "/demo/me", label: "내 작업실 워크북" }}
          />
        </>
      ) : (
        <>
          <p className="text-[15px] leading-relaxed text-ink-2">
            로그인하면 방문할 때마다 남긴 마음 변화가 여기에 모여요. 가입하지 않아도 체크는 바로 해 볼 수 있어요.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/demo/wellness/check" className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
              마음 체크 해 보기
            </Link>
            <button type="button" onClick={() => requireLogin()} className="rounded-full border border-ink px-5 py-2.5 text-[14px]">
              간편 가입
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function Actions({ primary, secondary }: { primary: { href: string; label: string }; secondary?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link href={primary.href} className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
        {primary.label}
      </Link>
      {secondary && (
        <Link href={secondary.href} className="rounded-full border border-ink px-5 py-2.5 text-[14px]">
          {secondary.label}
        </Link>
      )}
    </div>
  );
}
