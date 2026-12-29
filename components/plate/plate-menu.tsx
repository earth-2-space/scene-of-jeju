"use client";

import { useRef, useState, type CSSProperties, type RefObject } from "react";
import { sendPlateOrderAction } from "@/app/plate/actions";
import { missingPicks, NAME_MAX, NOTICE, SECTIONS, TEMPS, type PlatePicks } from "@/lib/plate";

/** 콜라주는 너비 375를 기준으로 그리고, 화면 너비에 맞춰 함께 커져요 */
const u = (n: number) => `calc(${n} * 100cqw / 375)`;
const at = (left: number, top: number, width: number): CSSProperties => ({
  position: "absolute",
  left: u(left),
  top: u(top),
  width: u(width),
});

const PAPER: CSSProperties = {
  background: "#e4e2da url(/workbook/eco-emboss-beige/paper.jpg) top center / 1000px auto",
};

export function PlateMenu() {
  const sheet = useRef<HTMLDialogElement>(null);
  const [picks, setPicks] = useState<Partial<PlatePicks>>({});
  // 한 번 더 누르면 고른 것을 지워요
  const toggle = (key: keyof PlatePicks, value: string) =>
    setPicks((p) => ({ ...p, [key]: p[key] === value ? "" : value }));
  const any = Object.values(picks).some(Boolean);

  return (
    <main
      className="min-h-dvh text-[#4a4740]"
      style={PAPER}
    >
      <div className="mx-auto max-w-[520px] pb-[calc(112px+env(safe-area-inset-bottom))]">
        <Collage />

        <div className="px-6">
          {SECTIONS.map((s) => (
            <section
              key={s.key}
              aria-labelledby={`plate-${s.key}`}
              className="border-t border-[#4a4740]/60 pt-5 pb-4 first:border-t-0"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id={`plate-${s.key}`} className="text-[20px] leading-tight font-bold whitespace-nowrap">
                  {s.no}. {s.title} / <span className="text-[16px] font-medium">{s.ko}</span>
                </h2>
                {s.key === "tea" && (
                  <div role="group" aria-label="차 온도" className="flex gap-4">
                    {TEMPS.map((t) => (
                      <Option key={t} name={t} small on={picks.temp === t} onToggle={() => toggle("temp", t)} />
                    ))}
                  </div>
                )}
              </div>
              {s.key === "tea" && <p className="text-[13px] font-semibold text-[#7a5449]">{NOTICE}</p>}
              <div role="group" aria-labelledby={`plate-${s.key}`} className="mt-2 grid grid-cols-2 gap-x-3">
                {s.options.map((o) => (
                  <Option key={o} name={o} on={picks[s.key] === o} onToggle={() => toggle(s.key, o)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {any && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 px-6 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => sheet.current?.showModal()}
            className={`${SOLID} pointer-events-auto mx-auto block max-w-[472px]`}
          >
            주문하기
          </button>
        </div>
      )}

      <OrderSheet ref={sheet} picks={picks} onReset={() => setPicks({})} />
    </main>
  );
}

const SOLID = "min-h-13 w-full cursor-pointer rounded-control bg-[#2b211d] text-[17px] font-semibold text-[#f2efe8]";

/** 고른 메뉴를 확인하고 이름을 적어 보내는 화면. 보내면 어드민 주문 탭에 쌓여요 */
function OrderSheet({
  ref,
  picks,
  onReset,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  picks: Partial<PlatePicks>;
  onReset: () => void;
}) {
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  // 답을 못 받아 다시 보내도 같은 주문이면 한 건만 남도록, 주문 내용마다 번호를 하나씩 써요
  const ticket = useRef({ id: "", content: "" });
  const missing = missingPicks(picks);
  const sent = state === "sent";

  async function send() {
    if (state !== "idle") return;
    if (!name.trim()) return setError("이름이나 별명을 적어 주세요.");
    setState("sending");
    setError(null);
    const order = { tea: "", temp: "", cake: "", postcard: "", ...picks, name: name.trim() };
    const content = JSON.stringify(order);
    if (ticket.current.content !== content) ticket.current = { id: newId(), content };
    try {
      const res = await sendPlateOrderAction({ ...order, id: ticket.current.id });
      if ("error" in res) {
        setError(res.error);
        setState("idle");
      } else setState("sent");
    } catch {
      setError("주문을 보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.");
      setState("idle");
    }
  }

  // 보낸 주문을 닫으면 메뉴판을 비워서 다음 사람이 바로 고를 수 있어요
  const onClose = () => {
    setError(null);
    if (!sent) return;
    ticket.current = { id: "", content: "" };
    setName("");
    setState("idle");
    onReset();
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="plate-sheet"
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto text-[#2b211d]"
      style={PAPER}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="mx-auto flex min-h-full max-w-[520px] flex-col px-6 pt-[calc(32px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))]"
      >
        <div aria-live="polite">
          <h2 id="plate-sheet" className="text-[24px] font-bold">
            {sent ? "주문이 들어갔어요" : "주문 확인"}
          </h2>
          {sent && <p className="mt-1 text-[16px]">{name.trim()} 님, 준비되면 가져다 드릴게요.</p>}
        </div>

        <dl className="my-6 border-b border-[#4a4740]/60">
          {SECTIONS.map((s) => (
            <div key={s.key} className="flex items-baseline gap-4 border-t border-[#4a4740]/60 py-4">
              <dt className="w-[96px] shrink-0 text-[15px] font-medium text-[#4a4740]">{s.ko}</dt>
              <dd className="text-[20px] leading-snug font-bold break-keep">
                {picks[s.key] || "–"}
                {s.key === "tea" && picks.temp && ` · ${picks.temp}`}
              </dd>
            </div>
          ))}
        </dl>

        {!sent && missing.length === 0 && (
          <label className="block">
            <span className="text-[15px] font-medium text-[#4a4740]">이름 또는 별명</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX}
              autoComplete="off"
              className="mt-1 w-full border-b border-[#2b211d] bg-transparent py-2 text-[20px] font-semibold outline-none focus-visible:border-b-2 focus-visible:outline-none"
            />
          </label>
        )}
        {!sent && missing.length > 0 && (
          <p className="text-[16px] font-semibold text-[#7a5449]">아직 고르지 않은 것이 있어요: {missing.join(", ")}</p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-[15px] font-semibold text-[#7a5449]">
            {error}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-1 pt-8">
          {!sent && missing.length === 0 && (
            <button type="submit" disabled={state === "sending"} className={`${SOLID} disabled:opacity-60`}>
              {state === "sending" ? "보내는 중" : "주문 보내기"}
            </button>
          )}
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className={sent || missing.length > 0 ? SOLID : "min-h-12 w-full cursor-pointer text-[16px] font-medium underline underline-offset-4"}
          >
            {sent ? "확인" : "메뉴 다시 고르기"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/** randomUUID는 https에서만 있어서, 같은 와이파이의 http 주소로 시험할 때를 위해 직접 만들어요 */
function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
}

/* 그림은 장식이라 읽어주지 않고, 글은 이미지가 아닌 실제 글자예요 */
/* eslint-disable @next/next/no-img-element */
function Collage() {
  return (
    <header className="[container-type:inline-size]">
      <div className="relative" style={{ height: u(566) }}>
        <img
          src="/plate/emboss.webp"
          alt=""
          style={{
            ...at(8, 8, 359),
            maskImage:
              "linear-gradient(to right, transparent, #000 4%, #000 96%, transparent), linear-gradient(transparent, #000 25%, #000 75%, transparent)",
            maskComposite: "intersect",
          }}
        />

        {/* 그림과 글 뒤에 깔린 종이 조각 */}
        <svg aria-hidden viewBox="0 0 375 566" className="absolute inset-0 size-full">
          <g fill="#8a7c58" opacity="0.24">
            <path d="M42 138Q40 104 70 97Q112 86 148 97Q168 104 171 121Q188 133 186 156Q184 172 179 184L334 193L362 238L288 302L22 308L7 262L20 198L44 199Q39 170 42 138Z" />
            <path d="M279 320Q286 300 318 300Q346 299 352 324L361 366Q362 379 352 389L324 430L366 440L364 551L74 556L48 526L62 478L176 450L228 447L206 408Q202 399 209 392L272 338Z" />
          </g>
          <path d="M16 354Q15 346 23 344L143 317Q155 314 159 325L183 408Q185 418 176 421L48 458Q38 460 35 450Z" fill="#8a7c58" opacity="0.24" />
        </svg>

        <h1 style={at(175, 46, 190)}>
          <img src="/plate/title.webp" alt="JEJU PLATE" className="w-full" />
        </h1>
        <img src="/plate/cup.webp" alt="" style={at(50, 112, 128)} />
        <img src="/plate/cake.webp" alt="" style={at(218, 312, 128)} />
        <img src="/plate/postcard.webp" alt="" style={at(24, 326, 150)} />

        <p
          className="font-medium whitespace-nowrap"
          style={{ ...at(24, 225, 330), fontSize: u(14), lineHeight: u(23), letterSpacing: "-0.02em" }}
        >
          제주 사람들이 오래 곁에 두어 온 것들을 한 접시에 담았어요.
          <br />
          꽃과 귤로 우린 차 한 잔,
          <br />
          제주의 수호석 동자석을 빚은 케이크 한 조각.
        </p>
        <div
          className="text-right font-medium whitespace-nowrap"
          style={{ ...at(24, 463, 326), fontSize: u(14), lineHeight: u(23), letterSpacing: "-0.02em" }}
        >
          <p className="font-bold">오늘, 당신에게 창 하나를 내어 드려요.</p>
          <p style={{ marginTop: u(8) }}>
            돌담 너머 풍경을 마주하고, 섬을 닮은 돌 접시 위에서
            <br />
            귤밭 삽 모양 포크로 한 입씩 캐내 보세요.
          </p>
        </div>
      </div>
    </header>
  );
}

function Option({ name, on, small, onToggle }: { name: string; on: boolean; small?: boolean; onToggle: () => void }) {
  return (
    <label
      className={`relative flex min-h-11 cursor-pointer items-center rounded-[4px] font-medium has-focus-visible:shadow-[0_0_0_2px_#767a5f] ${small ? "gap-2 text-[14px]" : "gap-2.5 text-[16px]"}`}
    >
      <input type="checkbox" checked={on} onChange={onToggle} className="absolute inset-0 cursor-pointer opacity-0" />
      <span aria-hidden className={`shrink-0 border border-[#2b211d] ${small ? "size-[18px]" : "size-[22px]"}`}>
        {on && (
          <svg viewBox="0 0 30 30" className="size-full overflow-visible">
            <path d="M5 14.5c3 2.5 5.5 5.5 7.5 9C16.5 14.5 22 6 31 -2" fill="none" stroke="#2b211d" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="whitespace-nowrap">{name}</span>
    </label>
  );
}
