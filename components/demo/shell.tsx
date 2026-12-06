"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Dropdown } from "@/components/ui/dropdown";
import { DEMO_LANGS, LANG_NAME, LANG_SHORT } from "@/lib/demo/i18n";
import { useDemo } from "@/lib/demo/state";
import { detailParent } from "./detail-nav";
import { LoginDialog } from "./login-dialog";

/** 지금 홈페이지의 대문자 영문 탭 이름을 그대로 이어 써요(ABOUT·ARCHIVE·WITH는 1월에 그대로 옮겨요). */
const NAV = [
  { href: "/demo/ritual", label: "RITUAL" },
  { href: "/demo/wellness", label: "WELLNESS" },
  { href: "/demo/scenes", label: "SCENES" },
  { href: "/demo/colors", label: "COLORS" },
  { href: "/demo/story", label: "STORY" },
  { href: "/demo/lab", label: "LAB" },
  { href: "/demo/contact", label: "CONTACT" },
];

export function DemoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang, setLang, state, dispatch, requireLogin } = useDemo();
  const [menuOpen, setMenuOpen] = useState(false);
  const home = pathname === "/demo";
  const parent = detailParent(pathname);

  const account = state.user ? (
    <Link
      href="/demo/me"
      onClick={() => setMenuOpen(false)}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink px-3.5 text-[13px] leading-none font-medium"
    >
      {t.studio}
      <span className="text-ink-3">· {state.user.name}</span>
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => {
        setMenuOpen(false);
        requireLogin();
      }}
      className="inline-flex h-9 items-center rounded-full border border-ink px-3.5 text-[13px] leading-none font-medium"
    >
      {t.login}
    </button>
  );

  const langOptions = DEMO_LANGS.map((l) => ({ value: l, label: LANG_NAME[l], hint: LANG_SHORT[l] }));
  const langSelect = (align: "start" | "end") => (
    <Dropdown value={lang} options={langOptions} onChange={setLang} label={t.language} icon={<GlobeIcon />} align={align} />
  );

  return (
    <div lang={lang} className="demo-root flex min-h-dvh flex-col bg-raw text-ink">
      <div className="flex items-center justify-center gap-3 bg-ink px-4 py-1.5 text-center text-[12px] text-raw">
        <span>{t.banner}</span>
        <button
          type="button"
          onClick={() => {
            // 리허설 → 본 시연 사이: 예약·로그인·공개 상태와 언어를 처음으로, 화면도 홈 맨 위로
            dispatch({ type: "reset" });
            setLang("ko");
            setMenuOpen(false);
            router.push("/demo");
            window.scrollTo({ top: 0 });
          }}
          className="shrink-0 underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          {t.reset}
        </button>
      </div>

      <header className="sticky top-0 z-20 border-b border-raw-line bg-raw/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-8">
          {/* 모바일 상세 페이지: 로고 자리에 부모 목록으로 돌아가는 버튼(앱처럼). 데스크톱은 늘 로고 */}
          {parent && (
            <Link
              href={parent.href}
              aria-label={`${parent.label} 목록으로`}
              className="-ml-1.5 inline-flex h-9 items-center gap-0.5 pr-2 text-[15px] font-medium lg:hidden"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {parent.label}
            </Link>
          )}
          <Link
            href="/demo"
            className={`font-serif text-[19px] font-semibold tracking-[-0.01em] ${parent ? "hidden lg:inline" : ""}`}
          >
            Scene of Jeju
          </Link>

          <nav aria-label="주요 메뉴" className="hidden gap-5 lg:flex">
            {NAV.map((n) => {
              const on = pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  className={`font-serif text-[13px] tracking-[0.12em] ${
                    on ? "text-ink underline decoration-1 underline-offset-[10px]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-2.5 lg:flex">
            {langSelect("end")}
            {account}
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="demo-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="ml-auto inline-flex h-9 items-center rounded-full border border-raw-line px-3.5 text-[13px] leading-none lg:hidden"
          >
            {menuOpen ? "닫기" : "메뉴"}
          </button>
        </div>

        {menuOpen && (
          <div id="demo-menu" className="border-t border-raw-line px-4 pt-3 pb-5 lg:hidden">
            <nav aria-label="주요 메뉴" className="flex flex-col">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={pathname.startsWith(n.href) ? "page" : undefined}
                  className="border-b border-raw-line/70 py-3 font-serif text-[15px] tracking-[0.12em]"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex items-center justify-between gap-3">
              {langSelect("start")}
              {account}
            </div>
          </div>
        )}
      </header>

      {!home && t.koreanOnly && (
        <p className="border-b border-raw-line bg-raw-2/60 px-4 py-2 text-center text-[12px] text-ink-2">{t.koreanOnly}</p>
      )}

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-8 pb-20 sm:px-8 sm:pt-12">{children}</main>

      <footer className="border-t border-raw-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-8 text-[12px] text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>씬오브제주 · 제주특별자치도 제주시 애월읍 금성하안길 2</p>
          <p>{t.reviewNote || "시연 범위: RITUAL · WELLNESS · SCENES · COLORS · STORY · LAB · 내 작업실"}</p>
        </div>
      </footer>

      <LoginDialog />
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.2">
      <circle cx="8" cy="8" r="6.2" />
      <path d="M1.8 8h12.4M8 1.8c1.7 1.8 2.5 3.9 2.5 6.2S9.7 12.4 8 14.2C6.3 12.4 5.5 10.3 5.5 8S6.3 3.6 8 1.8Z" />
    </svg>
  );
}
