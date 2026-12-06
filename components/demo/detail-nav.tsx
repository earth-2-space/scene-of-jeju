import Link from "next/link";

/*
 * 상세 페이지 길찾기.
 * - 데스크톱: 위쪽 경로 한 줄(Crumbs) "COLORS / 006 Persimmon"
 * - 모바일: 헤더 왼쪽이 "‹ 자연도감"으로 바뀌어요(shell.tsx가 detailParent로 판단)
 * - 모두: 맨 아래 이전 · 목록 · 다음(PrevNext)
 * "‹"는 이전 페이지가 아니라 항상 부모 목록으로 가요. 이전 페이지는 기기의 뒤로 가기가 맡아요.
 */

const SECTIONS = [
  { prefix: "/demo/scenes/", href: "/demo/scenes", label: "장면들", eyebrow: "SCENES" },
  { prefix: "/demo/colors/", href: "/demo/colors", label: "자연도감", eyebrow: "COLORS" },
  { prefix: "/demo/story/", href: "/demo/story", label: "브랜드 이야기", eyebrow: "STORY" },
  { prefix: "/demo/wellness/", href: "/demo/wellness", label: "웰니스", eyebrow: "WELLNESS" },
] as const;

export type DetailSection = (typeof SECTIONS)[number];

/** 상세 페이지면 돌아갈 부모 목록을, 아니면 undefined를 돌려줘요 */
export function detailParent(pathname: string): DetailSection | undefined {
  return SECTIONS.find((s) => pathname.startsWith(s.prefix) && pathname.length > s.prefix.length);
}

function section(href: string) {
  return SECTIONS.find((s) => s.href === href)!;
}

/** 데스크톱 위쪽 경로 한 줄. 모바일에서는 헤더가 같은 역할을 해서 숨겨요 */
export function Crumbs({ parent, current }: { parent: DetailSection["href"]; current: string }) {
  const s = section(parent);
  return (
    <nav aria-label="현재 위치" className="hidden lg:block">
      <ol className="flex items-center gap-2 font-serif text-[13px] tracking-[0.12em] text-ink-3">
        <li>
          <Link href={s.href} className="underline-offset-4 hover:text-ink hover:underline">
            {s.eyebrow}
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="max-w-[480px] truncate text-ink-2">
          {current}
        </li>
      </ol>
    </nav>
  );
}

export type NavItem = { href: string; caption: string; label: string };

/** 맨 아래 이전 · 목록 · 다음. 처음·끝에서는 그쪽 칸을 비워 둬요 */
export function PrevNext({ parent, prev, next }: { parent: DetailSection["href"]; prev?: NavItem; next?: NavItem }) {
  const s = section(parent);
  return (
    <nav aria-label={`${s.label} 이어 보기`} className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-raw-line pt-5">
      <div className="min-w-0">
        {prev && (
          <Link href={prev.href} rel="prev" className="group flex min-w-0 flex-col items-start gap-0.5">
            <span className="text-[12px] text-ink-3">← {prev.caption}</span>
            <span className="max-w-full truncate text-[14px] font-medium group-hover:underline">{prev.label}</span>
          </Link>
        )}
      </div>
      <Link href={s.href} className="inline-flex h-9 items-center rounded-full border border-ink px-4 text-[13px] leading-none font-medium">
        목록
      </Link>
      <div className="min-w-0">
        {next && (
          <Link href={next.href} rel="next" className="group flex min-w-0 flex-col items-end gap-0.5 text-right">
            <span className="text-[12px] text-ink-3">{next.caption} →</span>
            <span className="max-w-full truncate text-[14px] font-medium group-hover:underline">{next.label}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

/** 목록에서 앞뒤 항목을 찾아 NavItem으로 바꿔요 */
export function neighbors<T>(list: T[], index: number, toItem: (item: T, caption: string) => NavItem) {
  return {
    prev: index > 0 ? toItem(list[index - 1], "이전") : undefined,
    next: index >= 0 && index < list.length - 1 ? toItem(list[index + 1], "다음") : undefined,
  };
}
