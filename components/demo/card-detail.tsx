"use client";

import Image from "next/image";
import { useState } from "react";
import { DEMO_CARDS, getCard, type DemoCard, type JournalEntry, type Sensitivity } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";
import { Crumbs, PrevNext, neighbors } from "./detail-nav";
import { PhotoSlot, Tag } from "./ui";

const SENSITIVITY: { key: keyof Sensitivity; label: string; en: string }[] = [
  { key: "sun", label: "햇빛", en: "sun" },
  { key: "laundry", label: "세탁", en: "Laundry" },
  { key: "ph", label: "PH", en: "" },
];

/** 도감 카드 상세: 앞면(COLORS 타일) + 뒷면(원료카드 구성) + 염색일지 */
export function CardDetail({ id }: { id: string }) {
  const c = getCard(id)!;
  const { state, dispatch, requireLogin } = useDemo();
  const [writing, setWriting] = useState(false);
  const entries = state.journal[c.id] ?? [];
  const around = neighbors(DEMO_CARDS, DEMO_CARDS.findIndex((x) => x.id === c.id), (x, caption) => ({
    href: `/demo/colors/${x.id}`,
    caption,
    label: `${x.no} ${x.nameKo}`,
  }));

  return (
    <div className="flex flex-col gap-10">
      <Crumbs parent="/demo/colors" current={`${c.no} ${c.nameEn}`} />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:gap-10">
        <figure className="flex flex-col gap-2">
          <PhotoSlot
            swatch={c.swatch}
            src={c.image}
            alt={`${c.no} ${c.nameEn}`}
            label=""
            eager
            sizes="(min-width: 1024px) 320px, 100vw"
            className="aspect-[2/3] rounded-[18px] border border-raw-line"
          >
            {!c.image && <span className="absolute top-3 right-4 font-serif text-[28px] text-raw/90">{c.no}</span>}
          </PhotoSlot>
          <figcaption className="text-[12px] text-ink-3">
            앞면 {c.image ? "· 지금 홈페이지 COLORS 타일" : "· 사진이 생기면 채워요"}
          </figcaption>
        </figure>

        <CardBack c={c} />
      </div>

      <section aria-labelledby="journal-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="journal-title" className="text-[18px] font-semibold">
            염색일지 <span className="text-ink-3">{entries.length}</span>
          </h2>
          {!writing && (
            <button
              type="button"
              onClick={() => requireLogin(() => setWriting(true))}
              className="rounded-full border border-ink px-4 py-2 text-[13px] font-medium"
            >
              일지 쓰기
            </button>
          )}
        </div>

        {writing && (
          <JournalForm
            onCancel={() => setWriting(false)}
            onSave={(entry) => {
              dispatch({ type: "journal", id: c.id, entry });
              setWriting(false);
            }}
          />
        )}

        {entries.length === 0 && !writing ? (
          <p className="rounded-[14px] border border-dashed border-raw-line px-4 py-6 text-center text-[14px] text-ink-3">
            아직 기록이 없어요. 이 자연으로 처음 물들여 본 기록을 남겨 주세요.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead className="text-ink-3">
                <tr className="border-b border-raw-line">
                  {["결과", "날짜", "계절", "온도", "지역", "매염", "원단", "메모", "기록"].map((h) => (
                    <th key={h} className="py-2 pr-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => (
                  <tr key={i} className="border-b border-raw-line/70">
                    <td className="py-2.5 pr-3">
                      <span className="inline-block size-5 rounded-full" style={{ background: e.result }} />
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{e.date}</td>
                    <td className="py-2.5 pr-3">{e.season}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{e.temp}</td>
                    <td className="py-2.5 pr-3">{e.region}</td>
                    <td className="py-2.5 pr-3">{e.mordant}</td>
                    <td className="py-2.5 pr-3">{e.fabric}</td>
                    <td className="py-2.5 pr-3 text-ink-2">{e.memo}</td>
                    <td className="py-2.5 pr-3 text-ink-3">{e.author}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PrevNext parent="/demo/colors" {...around} />
    </div>
  );
}

/**
 * 카드 뒷면. 드라이브 '원료카드 ver.3' 구성을 그대로 따라요:
 * 큰 영문 이름 → 번호 · [한글] → 색 막대 → 키워드 · 한 줄 → 영어 두 줄 → [민감도 / Sensitivity] → 관리 한 줄
 */
function CardBack({ c }: { c: DemoCard }) {
  return (
    <article className="flex flex-col rounded-[18px] border border-raw-line bg-[#f6f4f0] p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <Tag tone={c.kind === "dye" ? "jjok" : "moss"}>{c.kind === "dye" ? "염료" : "들풀"}</Tag>
        <h1 className="text-right text-[40px] leading-none font-bold tracking-[-0.03em] sm:text-[56px]">{c.nameEn}</h1>
      </div>
      <div className="mt-4 text-right">
        <p className="text-[30px] leading-none font-medium tabular-nums">{c.no}</p>
        <p className="mt-1 text-[16px] font-medium">[{c.nameKo}]</p>
      </div>

      {c.cardImage && (
        <div className="relative mt-6 aspect-[2/3] w-full max-w-[280px] self-center overflow-hidden rounded-[10px] border border-raw-line">
          <Image src={c.cardImage} alt={`${c.nameKo} 원료카드`} fill sizes="280px" className="object-cover" />
        </div>
      )}

      <div className="mt-10 grid gap-8 sm:grid-cols-[1.2fr_1fr] sm:items-end">
        <div>
          <span className="flex gap-1.5" aria-hidden="true">
            {c.swatch.map((s) => (
              <span key={s} className="h-2.5 w-9" style={{ background: s }} />
            ))}
          </span>
          {c.keywords ? (
            <>
              <p className="mt-4 text-[19px] font-bold">{c.keywords}</p>
              <p className="mt-1 text-[16px] text-ink-2">{c.desc}</p>
            </>
          ) : (
            <p className="mt-4 text-[14px] text-ink-3">키워드와 한 줄 설명은 원료카드 내용을 받아서 채워요.</p>
          )}
          {c.en && (
            <p className="mt-4 text-[13px] leading-relaxed text-ink-3">
              {c.en[0]}
              <br />
              {c.en[1]}
            </p>
          )}
        </div>

        <div>
          <p className="text-center text-[14px] font-semibold">[ 민감도 / Sensitivity ]</p>
          {c.sensitivity ? (
            <div className="mt-3 flex justify-around">
              {SENSITIVITY.map((s) => (
                <div key={s.key} className="flex flex-col items-center gap-1.5">
                  <span className="text-[12px] text-ink-2">
                    {s.label}
                    {s.en && <span className="text-ink-3"> ({s.en})</span>}
                  </span>
                  <Rings level={c.sensitivity![s.key]} label={`${s.label} 민감도 ${c.sensitivity![s.key]} / 3`} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-center text-[12px] text-ink-3">단계 값은 원료카드에서 옮겨 와요</p>
          )}
          {c.care && <p className="mt-3 text-center text-[12px] leading-relaxed text-ink-2">+ {c.care}</p>}
        </div>
      </div>
    </article>
  );
}

/** 원료카드의 동심원 아이콘. 단계(1~3)만큼 안쪽부터 진하게 그려요 */
function Rings({ level, label }: { level: number; label: string }) {
  return (
    <svg viewBox="0 0 44 44" className="size-11" role="img" aria-label={label}>
      {[20, 14, 8].map((r, i) => (
        <circle key={r} cx="22" cy="22" r={r} fill="none" stroke={3 - i <= level ? "#262521" : "#d9d2c4"} strokeWidth="1.2" />
      ))}
      <circle cx="22" cy="22" r="2.5" fill="#262521" />
    </svg>
  );
}

const RESULT_TONES = ["#6f7a5c", "#a7ad86", "#8a5a36", "#c7a03a", "#3d5f8a", "#b4465a"];

function JournalForm({ onSave, onCancel }: { onSave: (e: JournalEntry) => void; onCancel: () => void }) {
  const [mordant, setMordant] = useState("명반 후매염");
  const [fabric, setFabric] = useState("면");
  const [result, setResult] = useState(RESULT_TONES[0]);
  const [memo, setMemo] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          date: "2026.12.09",
          author: "윤*",
          season: "초겨울",
          temp: "9°C",
          region: "애월 금성리",
          mordant,
          fabric,
          result,
          memo: memo.trim() || "시연에서 남긴 기록",
        });
      }}
      className="mb-4 grid gap-4 rounded-[18px] border border-raw-line bg-paper/70 p-5 sm:grid-cols-2"
    >
      <p className="text-[12px] text-ink-3 sm:col-span-2">
        기존 SAMPLE TEST 시트(소재 · 날짜 · 과정 · 원단 · 이야기)를 옮긴 양식이에요. 날짜 · 계절 · 온도 · 지역은 자동으로 채워져요 (2026.12.09 ·
        초겨울 · 9°C · 애월 금성리)
      </p>
      <label className="flex flex-col gap-1.5 text-[13px]">
        매염
        <select value={mordant} onChange={(e) => setMordant(e.target.value)} className="h-10 rounded-[10px] border border-raw-line bg-paper px-3 text-[16px] sm:text-[14px]">
          {["명반 후매염", "철 선매염", "철 후매염", "매염 없음"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-[13px]">
        원단
        <select value={fabric} onChange={(e) => setFabric(e.target.value)} className="h-10 rounded-[10px] border border-raw-line bg-paper px-3 text-[16px] sm:text-[14px]">
          {["면", "실크", "린넨", "울", "레이온"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <fieldset className="flex flex-col gap-1.5 text-[13px]">
        <legend className="mb-1.5">나온 색</legend>
        <div className="flex gap-2">
          {RESULT_TONES.map((t) => (
            <button
              key={t}
              type="button"
              aria-label={`색 ${t}`}
              aria-pressed={result === t}
              onClick={() => setResult(t)}
              className={`size-8 rounded-full border-2 ${result === t ? "border-ink" : "border-transparent"}`}
              style={{ background: t }}
            />
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-[13px]">
        이야기
        <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="예: 잎맥이 선명하게 찍혔어요" className="h-10 rounded-[10px] border border-raw-line bg-paper px-3 text-[16px] sm:text-[14px]" />
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-raw">
          기록 남기기
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border border-raw-line px-4 py-2.5 text-[14px]">
          취소
        </button>
      </div>
    </form>
  );
}
