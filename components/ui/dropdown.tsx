"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type DropdownOption<T extends string> = {
  value: T;
  label: string;
  /** 오른쪽에 작게 붙는 보조 표기(예: 언어 코드) */
  hint?: string;
};

/**
 * 씬오브제주 드롭다운. 기본 <select> 대신 생지 바탕 · 먹 글자 · 알약형 버튼으로 맞춘 선택 상자예요.
 * 접근성은 listbox 패턴을 따라요: ↑↓로 옮기고 Enter·Space로 고르고 Esc로 닫아요. 바깥을 누르면 닫혀요.
 */
export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  label,
  icon,
  align = "end",
  className = "",
}: {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  /** 화면에 보이지 않는 이름(스크린리더용) */
  label: string;
  /** 버튼 앞에 붙는 작은 아이콘 */
  icon?: ReactNode;
  /** 펼친 목록을 버튼의 어느 쪽에 맞출지 */
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  // 바깥을 누르면 닫아요
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // 열리면 목록으로 포커스를 옮겨 키보드로 바로 고를 수 있게 해요
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  function openList() {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function close(refocus = true) {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }

  function pick(i: number) {
    onChange(options[i].value);
    close();
  }

  function onButtonKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    }
  }

  function onListKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => (i + 1) % options.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => (i - 1 + options.length) % options.length);
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        pick(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${current.label}`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKeyDown}
        className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] leading-none transition-colors ${
          open ? "border-ink bg-paper/70" : "border-raw-line hover:border-ink-3"
        }`}
      >
        {icon && (
          <span aria-hidden="true" className="text-ink-3">
            {icon}
          </span>
        )}
        <span>{current.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 text-ink-3 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKeyDown}
          className={`absolute top-full z-30 mt-2 min-w-[180px] rounded-[16px] border border-raw-line bg-raw p-1.5 shadow-[0_12px_32px_-16px_rgb(38_37_33/0.35)] outline-none ${
            align === "end" ? "right-0" : "left-0"
          }`}
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(i)}
                className={`flex h-10 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-[14px] ${
                  i === active ? "bg-raw-2" : ""
                } ${selected ? "font-semibold" : ""}`}
              >
                <span className="flex-1">{o.label}</span>
                {o.hint && <span className="font-serif text-[12px] tracking-[0.08em] text-ink-3">{o.hint}</span>}
                <svg aria-hidden="true" viewBox="0 0 12 12" className={`size-3 ${selected ? "text-ink" : "text-transparent"}`}>
                  <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
