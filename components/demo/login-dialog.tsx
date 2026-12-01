"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/state";
import { Modal, ModalHeader } from "./modal";

const PROVIDERS = [
  { id: "kakao", label: "카카오로 시작하기", className: "bg-[#FEE500] text-[#191919] border-[#FEE500]" },
  { id: "naver", label: "네이버로 시작하기", className: "bg-[#03C75A] text-[#fff] border-[#03C75A]" },
  { id: "google", label: "Google로 시작하기", className: "bg-[#fff] text-ink border-raw-line" },
  { id: "apple", label: "Apple로 시작하기", className: "bg-ink text-[#fff] border-ink", later: true },
] as const;

/** 간편 가입 팝업(시연). 어느 버튼을 눌러도 잠깐 뒤 데모 손님으로 로그인돼요. */
export function LoginDialog() {
  const { loginOpen, closeLogin, finishLogin } = useDemo();
  const [pending, setPending] = useState<string | null>(null);
  const [news, setNews] = useState(false);

  function start(provider: string) {
    setPending(provider);
    window.setTimeout(() => {
      setPending(null);
      finishLogin(provider);
    }, 700);
  }

  return (
    <Modal open={loginOpen} onClose={closeLogin} label="간편 가입">
      <ModalHeader title="간편 가입 · 로그인" sub="한두 번 터치로 시작해요. 내국인·외국인 모두 같아요." onClose={closeLogin} />
      <div className="flex flex-col gap-2.5 px-6 pt-3 pb-4">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={pending !== null}
            onClick={() => start(p.id)}
            className={`flex h-12 items-center justify-center gap-2 rounded-[12px] border text-[15px] font-medium disabled:opacity-60 ${p.className}`}
          >
            {pending === p.id ? "연결하는 중…" : p.label}
            {"later" in p && <span className="text-[11px] font-normal opacity-70">(예정)</span>}
          </button>
        ))}
      </div>
      <div className="border-t border-raw-line px-6 pt-4 pb-6 text-[12px] leading-relaxed text-ink-3">
        <p>
          <span className="font-medium text-ink-2">필수</span> 이용약관 · 개인정보 처리에 동의하고 시작해요.
        </p>
        <label className="mt-2 flex items-center gap-2 text-ink-2">
          <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="size-4 accent-jjok" />
          <span>
            <span className="font-medium">선택</span> 계절 소식·재방문 혜택 받기
          </span>
        </label>
        <p className="mt-3">14세 미만은 보호자 계정에 함께 기록돼요.</p>
      </div>
    </Modal>
  );
}
