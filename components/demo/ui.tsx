import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * 사진 자리. src가 있으면 사진을, 없으면 그 작품의 색으로 면을 채워 둬요.
 * 사진은 public/demo/ 아래에 있어요(지금 홈페이지·인스타그램·드라이브에서 받은 것).
 */
export function PhotoSlot({
  swatch,
  src,
  alt = "",
  label = "사진 자리",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  eager = false,
  fit = "cover",
  className = "",
  children,
}: {
  swatch: readonly [string, string] | readonly string[];
  src?: string;
  alt?: string;
  label?: string;
  sizes?: string;
  /** 첫 화면 큰 사진(LCP): 바로 불러와요. Next 16에서 priority 대신 loading·fetchPriority를 써요 */
  eager?: boolean;
  /** contain: 종이 바탕에 찍은 작품 누끼(아카이브 시안에서 잘라낸 것)를 잘리지 않게 보여 줘요 */
  fit?: "cover" | "contain";
  className?: string;
  children?: ReactNode;
}) {
  const background =
    src && fit === "contain" ? "#f1eee8" : `linear-gradient(150deg, ${swatch[0]} 0%, ${swatch[1] ?? swatch[0]} 100%)`;
  return (
    <div className={`relative overflow-hidden rounded-[14px] ${className}`} style={{ background }}>
      {src && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          fetchPriority={eager ? "high" : undefined}
          className={fit === "contain" ? "object-contain p-[6%]" : "object-cover"}
        />
      )}
      {children}
      {!src && label && (
        <span className="absolute bottom-2 left-2 rounded-full bg-raw/80 px-2 py-0.5 text-[11px] text-ink-2">
          {label}
        </span>
      )}
    </div>
  );
}

export function SectionHead({
  title,
  desc,
  href,
  more,
}: {
  title: string;
  desc?: string;
  href?: string;
  more?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-[24px] leading-tight font-semibold sm:text-[28px]">{title}</h2>
        {desc && <p className="mt-1.5 text-[14px] text-ink-2">{desc}</p>}
      </div>
      {href && more && (
        <Link href={href} className="shrink-0 text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline">
          {more} →
        </Link>
      )}
    </div>
  );
}

/** 페이지 맨 위 제목 */
export function PageTitle({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="mb-8">
      <p className="font-serif text-[12px] tracking-[0.18em] text-ink-3 uppercase">{eyebrow}</p>
      <h1 className="mt-2 font-serif text-[28px] leading-tight font-semibold break-keep sm:text-[36px]">{title}</h1>
      {desc && <p className="mt-2 max-w-[560px] text-[15px] text-ink-2">{desc}</p>}
    </div>
  );
}

/** 상태·표시용 작은 칩. "샘플"·"예정"처럼 아직 안 되는 것을 숨기지 않고 표시해요 */
export function Tag({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "jjok" | "moss" | "ink" }) {
  const toneClass = {
    line: "border-raw-line text-ink-2",
    jjok: "border-jjok/30 bg-jjok-soft text-jjok",
    moss: "border-moss/30 bg-moss-soft text-moss",
    ink: "border-ink bg-ink text-raw",
  }[tone];
  return (
    // w-fit: 세로로 쌓는 flex 안에서도 글자 폭만큼만 차지해요(가로로 늘어나지 않게)
    <span className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${toneClass}`}>
      {children}
    </span>
  );
}

/** 두 색 견본 점 */
export function Swatches({ colors, size = 14 }: { colors: readonly string[]; size?: number }) {
  return (
    <span className="inline-flex gap-1" aria-hidden="true">
      {colors.map((c) => (
        <span key={c} className="rounded-full border border-[rgb(0_0_0/0.06)]" style={{ width: size, height: size, background: c }} />
      ))}
    </span>
  );
}
