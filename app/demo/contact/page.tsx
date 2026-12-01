"use client";

import { useState } from "react";
import { PageTitle, PhotoSlot, Tag } from "@/components/demo/ui";
import { CONTACT_PHOTO } from "@/lib/demo/data";
import { useDemo } from "@/lib/demo/state";

const TOPICS = ["리추얼 · 예약", "단체 · 프라이빗", "협업 · 브랜드", "기타"];

/** 소통 · 문의(시연). 보내면 "접수됐어요"로 바뀌고, 실제로는 어드민 문의함으로 들어갈 자리예요. */
export default function ContactPage() {
  const { state, dispatch } = useDemo();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  if (state.inquirySent) {
    return (
      <div className="mx-auto flex max-w-[480px] flex-col items-center gap-4 py-12 text-center">
        <Tag tone="moss">접수됨</Tag>
        <h1 className="font-serif text-[28px] font-semibold">문의가 접수됐어요</h1>
        <p className="text-[15px] text-ink-2">
          {state.user ? `${state.user.name}님의 작업실 알림` : "남겨 주신 연락처"}으로 답을 드려요. 어드민 문의함에서 같은 대화로 이어져요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-14">
      <PhotoSlot
        swatch={["#e8e3d8", "#d9d2c4"]}
        src={CONTACT_PHOTO}
        alt="씬오브제주 아카이브 진열장"
        sizes="(min-width: 1024px) 420px, 100vw"
        className="hidden aspect-[9/16] lg:block"
      />
      <div className="max-w-[640px]">
        <PageTitle eyebrow="Contact" title="소통 · 문의" desc="예약, 단체, 협업 무엇이든 남겨 주세요. 외국어로 적어도 괜찮아요." />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!body.trim()) {
              setError("문의 내용을 적어 주세요.");
              return;
            }
            dispatch({ type: "inquiry" });
          }}
          className="flex flex-col gap-5"
        >
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium">무엇에 대한 문의인가요?</legend>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <label
                  key={t}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] ${
                    topic === t ? "border-ink bg-ink text-raw" : "border-raw-line text-ink-2"
                  }`}
                >
                  <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>
          {!state.user && (
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              답을 받을 연락처
              <input placeholder="이메일 또는 전화번호" className="h-11 rounded-[12px] border border-raw-line bg-paper px-4 text-[16px] font-normal sm:text-[14px]" />
            </label>
          )}
          <label className="flex flex-col gap-1.5 text-[13px] font-medium">
            문의 내용
            <textarea
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (error) setError("");
              }}
              rows={6}
              placeholder="예: 12월 20일에 8명 단체로 갈 수 있을까요?"
              className="rounded-[12px] border border-raw-line bg-paper px-4 py-3 text-[16px] font-normal sm:text-[14px]"
            />
            {error && <span className="text-[13px] font-normal text-[#a23a2c]">{error}</span>}
          </label>
          <button type="submit" className="h-12 rounded-full bg-ink text-[15px] font-medium text-raw">
            보내기
          </button>
        </form>
      </div>
    </div>
  );
}
