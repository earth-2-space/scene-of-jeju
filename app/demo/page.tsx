"use client";

import Link from "next/link";
import { Journey } from "@/components/demo/journey";
import { PhotoSlot, SectionHead, Swatches, Tag } from "@/components/demo/ui";
import { DEMO_CARDS, DEMO_PRICE, DEMO_RITUALS, DEMO_SCENES, DEMO_STORIES, HERO_PHOTO } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { formatWon } from "@/lib/rituals";

/** 홈. 시연에서 언어를 바꾸면 이 화면과 상단 메뉴가 바뀌어요. */
export default function DemoHome() {
  const { t, lang } = useDemo();
  const scenes = DEMO_SCENES.filter((s) => !s.mine).slice(0, 4);
  const cards = DEMO_CARDS.slice(0, 6);

  return (
    <div className="flex flex-col gap-20 sm:gap-28">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <Tag tone="moss">Jeju Wellness Destination 2024–2027</Tag>
          <p className="mt-6 font-serif text-[22px] leading-snug text-ink-2 sm:text-[26px]">
            “The moment you wear, you connect with nature.”
          </p>
          <h1 className="mt-3 font-serif text-[44px] leading-none font-semibold tracking-[-0.02em] sm:text-[64px]">
            Scene of Jeju
          </h1>
          <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-ink-2">{t.heroSub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/demo/ritual" className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-raw">
              {t.bookCta}
            </Link>
            <Link href="/demo/scenes" className="rounded-full border border-ink px-6 py-3 text-[15px] font-medium">
              {t.galleryCta}
            </Link>
          </div>
        </div>
        <PhotoSlot
          swatch={["#7d8a4f", "#d9c9a3"]}
          src={HERO_PHOTO}
          alt="금성리 씬오브제주 스튜디오"
          eager
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]"
        />
      </section>

      {/* 손님 흐름(클라이언트 시연 포인트): 고르기 → 물들이기 → 받기 → 걸기 */}
      <Journey />

      <section>
        <SectionHead title={t.ritualTitle} desc={t.ritualDesc} href="/demo/ritual" more={t.more} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_RITUALS.map((r) => (
            <article key={r.id} className="flex flex-col gap-3">
              <PhotoSlot swatch={r.swatch} src={r.photo} alt={t.rituals[r.id]} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/5]" />
              <h3 className="text-[16px] font-semibold">{t.rituals[r.id]}</h3>
              {lang === "ko" && <p className="text-[13px] leading-relaxed text-ink-2">{r.summary}</p>}
              <div className="mt-auto flex items-center justify-between">
                <span className="text-[14px]">
                  {formatWon(DEMO_PRICE)} <span className="text-ink-3">/ {t.perPerson}</span>
                </span>
                <Link href={`/demo/ritual?r=${r.id}`} className="text-[13px] font-medium underline underline-offset-4">
                  {t.book}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHead title={t.scenesTitle} desc={t.scenesDesc} href="/demo/scenes" more={t.more} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {scenes.map((s) => (
            <Link key={s.id} href={`/demo/scenes/${s.id}`} className="group flex flex-col gap-2">
              <PhotoSlot
                swatch={s.swatch}
                src={s.photo}
                fit={s.cutout ? "contain" : "cover"}
                alt={s.title}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="aspect-[3/4] transition-transform group-hover:-translate-y-0.5"
              />
              <span className="text-[15px] font-semibold">{s.title}</span>
              <span className="text-[12px] text-ink-3">
                No. {s.no} · {s.author}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHead title={t.colorsTitle} desc={t.colorsDesc} href="/demo/colors" more={t.more} />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {cards.map((c) => (
            <Link key={c.id} href={`/demo/colors/${c.id}`} className="flex flex-col gap-2 rounded-[14px] border border-raw-line bg-paper/60 p-2.5">
              <PhotoSlot swatch={c.swatch} src={c.image} alt={c.nameEn} label="" sizes="(min-width: 640px) 16vw, 33vw" className="aspect-[2/3]" />
              <span className="font-serif text-[12px] text-ink-3">{c.no}</span>
              <span className="text-[13px] font-semibold">{lang === "ko" ? c.nameKo : c.nameEn}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHead title={t.storyTitle} desc={t.storyDesc} href="/demo/story" more={t.more} />
          <ul className="flex flex-col divide-y divide-raw-line border-y border-raw-line">
            {DEMO_STORIES.slice(0, 2).map((s) => (
              <li key={s.id}>
                <Link href={`/demo/story/${s.id}`} className="flex items-center gap-4 py-4">
                  <PhotoSlot swatch={s.swatch} src={s.photo} label="" sizes="64px" className="size-16 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-[12px] text-ink-3">
                      {s.category} · {s.date}
                    </span>
                    <span className="mt-0.5 block truncate text-[15px] font-semibold">{s.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/demo/lab" className="flex flex-col justify-between gap-8 rounded-[20px] bg-ink p-7 text-raw">
          <div>
            <p className="font-serif text-[12px] tracking-[0.18em] uppercase opacity-70">Signature · LAB</p>
            <h2 className="mt-3 font-serif text-[26px] leading-tight font-semibold">{t.labTitle}</h2>
            <p className="mt-2 text-[14px] leading-relaxed opacity-80">{t.labDesc}</p>
          </div>
          <div className="flex items-center justify-between">
            <Swatches colors={["#8a5a36", "#6b4a33", "#4a3526"]} size={18} />
            <span className="text-[13px] underline underline-offset-4">{t.more} →</span>
          </div>
        </Link>
      </section>
    </div>
  );
}
