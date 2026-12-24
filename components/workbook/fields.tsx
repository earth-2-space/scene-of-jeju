"use client";

import type { CSSProperties } from "react";
import { textValue, type Answers, type ChoiceField, type Field, type ScaleField, type TextField } from "@/lib/workbook/eco";
import { patchAnswers } from "@/lib/workbook/store";

/** 이미지 픽셀 → 화면 크기. --u는 쪽 너비의 1/1414이에요 */
const u = (n: number) => `calc(${n} * var(--u))`;
const at = (x: number, y: number, w: number, h: number): CSSProperties => ({
  position: "absolute",
  left: u(x),
  top: u(y),
  width: u(w),
  height: u(h),
});

export function PageField({ field, answers }: { field: Field; answers: Answers }) {
  if (field.when && !field.when(answers)) return null;
  switch (field.type) {
    case "text":
    case "area":
      return <Text field={field} answers={answers} />;
    case "choice":
      return <Choice field={field} answers={answers} />;
    case "scale":
      return <Scale field={field} answers={answers} />;
  }
}

// ── 글 ───────────────────────────────────────────────────────────────────

/** 긴 글은 줄 안에 들어오게 글자를 줄여요(한글 1, 그 밖은 0.6 너비로 어림) */
function fitSize(value: string, size: number, width: number) {
  let len = 0;
  for (const c of value) len += /[ᄀ-ᇿ぀-ヿ㄰-㆏一-鿿가-힣○]/.test(c) ? 0.96 : 0.6;
  return Math.max(20, Math.min(size, (width - 12) / Math.max(len, 1)));
}

function Text({ field: f, answers }: { field: TextField; answers: Answers }) {
  const [x, y, w, h] = f.box;
  const value = textValue(f, answers);

  const onChange = (raw: string) => {
    const next = f.digits ? raw.replace(/\D/g, "") : raw;
    const patch: Answers = { [f.key]: next };
    if (f.checks && next) {
      const { key, value: v } = f.checks;
      const cur = answers[key];
      patch[key] = key === "care" ? [...(Array.isArray(cur) ? cur : []).filter((c) => c !== "없어요" && c !== v), v] : v;
    }
    patchAnswers(patch);
  };

  const shared = {
    "aria-label": f.label,
    value,
    maxLength: f.maxLength,
    placeholder: f.placeholder,
    autoComplete: "off",
    spellCheck: false,
  };
  // 종이에 바로 적는 느낌이라 칸의 배경과 테두리를 그리지 않아요. 고른 칸은 깜빡이는 커서로 알 수 있어요
  const look =
    "border-0 bg-transparent text-[#2b211d] font-medium caret-[#5f6646] shadow-none outline-none focus-visible:outline-none placeholder:font-normal placeholder:text-[#2b211d]/40 focus:placeholder:text-transparent";

  if (f.type === "area") {
    return (
      <textarea
        {...shared}
        onChange={(e) => onChange(e.target.value)}
        className={`${look} resize-none break-keep [overflow-wrap:anywhere]`}
        style={{ ...at(x, y, w, h), fontSize: u(f.size), lineHeight: u(42), padding: `${u(4)} ${u(8)}` }}
      />
    );
  }
  return (
    <>
      {f.drawn && (
        <span
          aria-hidden
          className="flex items-center justify-end whitespace-nowrap text-[#2b211d]"
          style={{ ...at(x - 200, y, 188, h), fontSize: u(25) }}
        >
          {f.label}
        </span>
      )}
      <input
        {...shared}
        type="text"
        inputMode={f.digits ? "numeric" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${look} ${f.align === "center" ? "text-center" : ""}`}
        style={{
          ...at(x, y, w, h),
          fontSize: u(fitSize(value, f.size, w)),
          padding: f.align === "center" ? 0 : `0 ${u(6)}`,
          borderBottom: f.drawn ? `${u(1.5)} solid #2b211d` : undefined,
        }}
      />
    </>
  );
}

// ── 선택 ─────────────────────────────────────────────────────────────────

function Choice({ field: f, answers }: { field: ChoiceField; answers: Answers }) {
  const cur = answers[f.key];
  const picked = (v: string) => (Array.isArray(cur) ? cur.includes(v) : cur === v);

  const toggle = (v: string) => {
    if (!f.multi) return patchAnswers({ [f.key]: picked(v) ? "" : v });
    const rest = (Array.isArray(cur) ? cur : []).filter((c) => c !== v);
    if (picked(v)) return patchAnswers({ [f.key]: rest });
    patchAnswers({ [f.key]: v === f.alone ? [v] : [...rest.filter((c) => c !== f.alone), v] });
  };

  const pad = f.hit ?? { left: 8, top: 7, height: f.box + 14 };

  return (
    <div role="group" aria-label={f.label} className={f.drawn ? "motion-safe:animate-[workbook-in_.35s_ease-out]" : undefined}>
      {f.options.map(([name, x, y, w]) => (
        <label
          key={name}
          className="cursor-pointer rounded-[4px] has-focus-visible:shadow-[0_0_0_2px_#767a5f]"
          style={at(x - pad.left, y - pad.top, w + pad.left, pad.height)}
        >
          <input
            type="checkbox"
            aria-label={name}
            checked={picked(name)}
            onChange={() => toggle(name)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {f.drawn && (
            <>
              <span
                aria-hidden
                className="border-[#2b211d]"
                style={{ ...at(pad.left, pad.top, f.box, f.box), borderWidth: u(1.5) }}
              />
              <span
                aria-hidden
                className="flex items-center whitespace-nowrap text-[#2b211d]"
                style={{ ...at(pad.left + f.box + 14, pad.top, w, f.box), fontSize: u(26) }}
              >
                {name}
              </span>
            </>
          )}
          {picked(name) && <Check style={at(pad.left, pad.top, f.box, f.box)} />}
        </label>
      ))}
      {f.note && (
        <p
          className="break-keep text-[#5b5047]"
          style={{ ...at(f.note[1], f.note[2], f.note[3], 60), fontSize: u(21), lineHeight: u(29) }}
        >
          {f.note[0]}
        </p>
      )}
    </div>
  );
}

/** 펜으로 그은 듯 네모 밖으로 살짝 나가는 체크 */
function Check({ style }: { style: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 30 30" className="pointer-events-none overflow-visible" style={style}>
      <path d="M5 14.5c3 2.5 5.5 5.5 7.5 9C16.5 14.5 22 6 31 -2" fill="none" stroke="#2b211d" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── 눈금 ─────────────────────────────────────────────────────────────────

/** 이미지의 동그라미가 10개라 왼쪽부터 1~10으로 적어요 */
function Scale({ field: f, answers }: { field: ScaleField; answers: Answers }) {
  const step = (f.x1 - f.x0) / 9;
  return (
    <div role="radiogroup" aria-label={`${f.label} 왼쪽은 ${f.low}, 오른쪽은 ${f.high}`}>
      {Array.from({ length: 10 }, (_, i) => {
        const v = String(i + 1);
        const on = answers[f.key] === v;
        return (
          <label
            key={v}
            className="cursor-pointer rounded-full has-focus-visible:shadow-[0_0_0_2px_#767a5f]"
            style={at(f.x0 + step * i - step / 2, f.y - 37, step, 74)}
          >
            <input
              type="radio"
              name={f.key}
              aria-label={`10칸 중 ${v}번째`}
              checked={on}
              onChange={() => patchAnswers({ [f.key]: v })}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {on && (
              <span aria-hidden className="pointer-events-none rounded-full bg-[#2b211d]" style={at(step / 2 - 21, 16, 42, 42)} />
            )}
          </label>
        );
      })}
    </div>
  );
}
