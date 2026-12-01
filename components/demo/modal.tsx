"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * 시연용 팝업. 폰에서는 아래에서 올라오는 시트, 웹에서는 가운데 창이에요.
 * 네이티브 <dialog>라 포커스 가두기·Esc 닫기가 기본으로 돼요.
 */
export function Modal({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-full rounded-t-[20px] border border-raw-line bg-raw p-0 text-ink sm:my-auto sm:max-w-[420px] sm:rounded-[20px]"
    >
      {open && children}
    </dialog>
  );
}

export function ModalHeader({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <div className="flex items-start gap-4 px-6 pt-6 pb-2">
      <div className="min-w-0">
        <h2 className="font-serif text-[20px] leading-tight font-semibold">{title}</h2>
        {sub && <p className="mt-1 text-[13px] text-ink-3">{sub}</p>}
      </div>
      <button type="button" onClick={onClose} className="ml-auto shrink-0 text-[13px] text-ink-3 hover:text-ink">
        닫기
      </button>
    </div>
  );
}
