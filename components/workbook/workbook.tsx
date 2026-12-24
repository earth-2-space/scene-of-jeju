"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { Modal, ModalHeader } from "@/components/demo/modal";
import { missingConsents, PAGES, pageImage, pageShift, SAMPLE_BOOKING, SAMPLE_FULL, textValue, type Answers, type TextField, type WorkbookPage } from "@/lib/workbook/eco";
import { replaceAnswers, useAnswers } from "@/lib/workbook/store";
import { PageField } from "./fields";
import { createCurl, type Curl } from "./page-curl";

const LAST = PAGES.length - 1;

/** 넘어가는 중인 한 장. 앞으로는 보던 쪽이 넘어가고, 뒤로는 앞쪽이 되돌아와 덮여요 */
type Turn = { id: number; leaf: number; under: number; back: boolean };

/** 버튼으로 한 장 넘기는 시간(밀리초) */
const TURN_MS = 1100;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 손님이 태블릿에서 쓰는 장면집. 버튼으로도 손으로도 종이가 휘어지며 넘어가요 */
export function Workbook() {
  const answers = useAnswers();
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [panel, setPanel] = useState<"toc" | "submit" | null>(null);
  const zoomed = useZoomed();

  const stage = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const cast = useRef<HTMLDivElement>(null);
  const curl = useRef<Curl | null>(null);
  // 넘어간 정도(p)와 갈 곳(goal). 손으로 끄는 동안에는 goal이 비어 있어요
  const motion = useRef<{ p: number; goal: number | null; ms: number; frame: number }>({ p: 0, goal: null, ms: 0, frame: 0 });

  const play = useCallback(() => {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    const from = m.p;
    const goal = m.goal ?? 0;
    const full = Math.abs(goal - from) === 1;
    let start = 0;
    const tick = (now: number) => {
      // 책장을 만드느라 첫 장면이 늦어져도 처음부터 보이게, 그려진 때부터 시간을 재요
      start ||= now;
      const t = Math.min(1, (now - start) / m.ms);
      const eased = full ? (1 - Math.cos(Math.PI * t)) / 2 : 1 - (1 - t) ** 3;
      m.p = from + (goal - from) * eased;
      curl.current?.paint(m.p);
      if (t < 1) m.frame = requestAnimationFrame(tick);
      else setTurn(null);
    };
    m.frame = requestAnimationFrame(tick);
  }, []);

  // 넘길 쪽이 화면에 준비되면 베껴서 책장을 만들어요
  const turnId = turn?.id;
  const leafPage = turn && PAGES[turn.leaf].id;
  useLayoutEffect(() => {
    const source = leafPage && stage.current?.querySelector<HTMLElement>(`[data-page="${leafPage}"]`);
    if (!source || !leaf.current || !cast.current) return;
    const m = motion.current;
    const c = createCurl(leaf.current, cast.current, source);
    curl.current = c;
    c.paint(m.p);
    if (m.goal !== null) play();
    return () => {
      cancelAnimationFrame(m.frame);
      curl.current = null;
      c.clear();
    };
  }, [turnId, leafPage, play]);

  const open = useCallback(
    (to: number, goal: number | null) => {
      const back = to < index;
      const m = motion.current;
      cancelAnimationFrame(m.frame);
      Object.assign(m, { p: back ? 1 : 0, goal, ms: TURN_MS });
      setTurn((t) => ({ id: (t?.id ?? 0) + 1, leaf: back ? to : index, under: back ? index : to, back }));
    },
    [index],
  );

  const goTo = useCallback(
    (i: number) => {
      const to = Math.max(0, Math.min(LAST, i));
      if (to === index) return;
      setIndex(to);
      if (calm()) setTurn(null);
      else open(to, to < index ? 0 : 1);
    },
    [index, open],
  );
  const step = useCallback((by: 1 | -1) => goTo(index + by), [goTo, index]);

  // ── 손으로 밀기 ──
  const drag = useRef<{ id: number; x: number; y: number; to: number | null; lastX: number; lastT: number; speed: number } | null>(null);
  const dragged = useRef(false);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (drag.current || zoomed || !e.isPrimary || e.button !== 0) return;
    // 마우스로는 글을 긁어 고를 수 있게 둬요
    if (e.pointerType === "mouse" && (e.target as HTMLElement).closest("input, textarea")) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, to: null, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
  };
  /** 종이 끝이 손가락을 따라오게, 끈 거리를 넘어간 정도로 바꿔요 */
  const reach = () => (stage.current?.querySelector<HTMLElement>("[data-page]")?.offsetWidth ?? 600) * 1.5;

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (d.to === null) {
      const dy = Math.abs(e.clientY - d.y);
      if (Math.abs(dx) < 8 && dy < 8) return;
      const to = index + (dx < 0 ? 1 : -1);
      if (dy > Math.abs(dx) || to < 0 || to > LAST) {
        drag.current = null;
        return;
      }
      d.to = to;
      d.x = e.clientX;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      (document.activeElement as HTMLElement | null)?.blur();
      if (!calm()) open(to, null);
      return;
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.speed = 0.6 * ((e.clientX - d.lastX) / dt) + 0.4 * d.speed;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    const m = motion.current;
    m.p = d.to > index ? Math.max(0, Math.min(1, -dx / reach())) : Math.max(0, Math.min(1, 1 - dx / reach()));
    curl.current?.paint(m.p);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.to === null) return;
    const forward = d.to > index;
    const way = forward ? -1 : 1;
    const moved = ((e.clientX - d.x) * way) / reach();
    // 손을 뗄 때 멈춰 있었으면 빠르기는 치지 않아요
    const speed = e.timeStamp - d.lastT < 80 ? d.speed * way : 0;
    // 조금만 밀어도 빠르게 튕기면 넘어가고, 되밀면 제자리로 돌아가요
    const go = e.type === "pointerup" && (speed > 0.35 || (moved > 0.22 && speed > -0.35));
    if (go) setIndex(d.to);
    if (calm()) return;
    const m = motion.current;
    m.goal = go === forward ? 1 : 0;
    m.ms = 260 + 620 * Math.abs(m.goal - m.p);
    if (curl.current) play();
  };

  // 트랙패드로 옆으로 쓸면 한 번에 한 장씩 넘겨요
  const wheel = useRef({ sum: 0, at: 0, used: false });
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const w = wheel.current;
    if (e.timeStamp - w.at > 160) Object.assign(w, { sum: 0, used: false });
    w.at = e.timeStamp;
    w.sum += e.deltaX;
    if (w.used || Math.abs(w.sum) < 50) return;
    w.used = true;
    step(w.sum > 0 ? 1 : -1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, dialog")) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const close = () => setPanel(null);
  const jump = (i: number) => {
    close();
    goTo(i);
  };
  const restart = (next: Answers) => {
    replaceAnswers(next);
    jump(0);
  };

  const page = PAGES[index];

  return (
    <main className="flex h-dvh flex-col bg-raw-2">
      <div
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(e) => {
          // 밀다가 손을 뗀 자리의 칸이 눌리지 않게 해요
          if (!dragged.current) return;
          dragged.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        onWheel={onWheel}
        className="workbook-stage"
        style={{ touchAction: zoomed ? "auto" : "pan-y pinch-zoom" }}
      >
        {/* 앞뒤 한 쪽씩은 미리 그려 둬요 */}
        {PAGES.map((p, i) => {
          if (Math.abs(i - index) > 1 && i !== turn?.leaf && i !== turn?.under) return null;
          const shown = i === (turn ? turn.under : index);
          return (
            <section
              key={p.id}
              data-page={p.id}
              aria-label={p.no ? `${p.no}쪽 ${p.title}` : p.title}
              inert={i !== index}
              className={`workbook-page shadow-[0_2px_24px_rgb(38_37_33/0.18)] ${shown ? "" : "invisible"}`}
            >
              <PageFace page={p} answers={answers} high={i === index} />
            </section>
          );
        })}
        {turn && (
          <div aria-hidden inert className="workbook-page workbook-over">
            <div className="absolute inset-0 overflow-hidden">
              <div ref={cast} className="workbook-cast" />
            </div>
            <div className="workbook-lens">
              <div ref={leaf} className="workbook-leaf" />
            </div>
          </div>
        )}
      </div>

      <nav aria-label="쪽 넘기기" className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-raw-line bg-raw px-4 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
        <button type="button" onClick={() => step(-1)} disabled={index === 0} className="btn min-h-11 justify-self-start px-5">
          이전
        </button>
        <button type="button" onClick={() => setPanel("toc")} className="min-h-11 rounded-control px-3 text-center leading-tight hover:bg-raw-2">
          <span className="block text-[14px] font-medium">{page.title}</span>
          <span className="text-[12px] text-ink-3">{page.no ? `${page.no}쪽 · 차례 보기` : "차례 보기"}</span>
        </button>
        {index === LAST ? (
          <button type="button" onClick={() => setPanel("submit")} className="btn btn-fill min-h-11 justify-self-end px-5">
            다 썼어요
          </button>
        ) : (
          <button type="button" onClick={() => step(1)} className="btn btn-fill min-h-11 justify-self-end px-5">
            다음
          </button>
        )}
      </nav>

      <Modal open={panel === "toc"} onClose={close} label="차례">
        <ModalHeader title="차례" onClose={close} />
        <ol className="px-3">
          {PAGES.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => jump(i)}
                aria-current={i === index ? "page" : undefined}
                className="flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-raw-2 aria-[current]:font-semibold"
              >
                <span className="w-6 text-ink-3">{p.no}</span>
                {p.title}
                {p.fields.length > 0 && <span className="ml-auto text-[12px] font-normal text-ink-3">쓰는 쪽</span>}
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-3 border-t border-raw-line px-6 pt-4 pb-6">
          <p className="hint">시연용이에요. 적은 내용은 이 탭에만 남고 어디에도 보내지 않아요.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => restart(SAMPLE_BOOKING)} className="btn min-h-10">예약 정보만 채우기</button>
            <button type="button" onClick={() => restart(SAMPLE_FULL)} className="btn min-h-10">전체 예시 채우기</button>
            <button type="button" onClick={() => restart({})} className="btn min-h-10">모두 비우고 처음부터</button>
          </div>
        </div>
      </Modal>

      <Modal open={panel === "submit"} onClose={close} label="장면집 마치기">
        <Submit answers={answers} onClose={close} onJump={(id) => jump(PAGES.findIndex((p) => p.id === id))} onRestart={() => restart({})} />
      </Modal>
    </main>
  );
}

/** 쪽 한 면: 이미지 위에 쓰는 칸을 얹어요 */
function PageFace({ page, answers, high = false }: { page: WorkbookPage; answers: Answers; high?: boolean }) {
  return (
    <div className="absolute inset-0 [--u:calc(100cqw/1414)]">
      <Image src={pageImage(page)} alt={page.alt} fill unoptimized loading="eager" decoding="sync" fetchPriority={high ? "high" : "low"} draggable={false} />
      <div className="absolute inset-0" style={{ transform: `translateX(calc(${pageShift(page)} * var(--u)))` }}>
        {page.fields.map((f) => (
          <PageField key={f.type === "choice" ? f.key + f.options[0][0] : f.key} field={f} answers={answers} />
        ))}
      </div>
    </div>
  );
}

/** 손가락으로 화면을 키워 보는 중인지. 그때는 넘기지 않고 화면을 옮길 수 있게 해요 */
function useZoomed() {
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return;
    const check = () => setZoomed(v.scale > 1.05);
    v.addEventListener("resize", check);
    return () => v.removeEventListener("resize", check);
  }, []);
  return zoomed;
}

function Submit({
  answers,
  onClose,
  onJump,
  onRestart,
}: {
  answers: Answers;
  onClose: () => void;
  onJump: (page: string) => void;
  onRestart: () => void;
}) {
  const missing = missingConsents(answers);
  if (missing.length > 0) {
    return (
      <>
        <ModalHeader title="확인이 필요한 칸이 있어요" sub="누르면 그 쪽으로 가요." onClose={onClose} />
        <ul className="flex flex-col gap-2 px-6 pt-3 pb-6">
          {missing.map((m) => (
            <li key={m.text}>
              <button type="button" onClick={() => onJump(m.page)} className="btn min-h-11 w-full justify-between px-4">
                {m.text}
                <span className="text-ink-3">{Number(m.page.slice(1))}쪽</span>
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const field = (key: string) =>
    PAGES.flatMap((p) => p.fields).find((f): f is TextField => f.type === "text" && f.key === key)!;
  const get = (key: string) => textValue(field(key), answers).trim();
  const birth = ["birth_y", "birth_m", "birth_d"].map(get);
  const rows = [
    ["지은이", get("author")],
    ["태어난 날", birth.every(Boolean) ? birth.join(". ") : ""],
    ["함께 쓴 자연", get("nature")],
    ["한 문장", get("sentence")],
  ];
  return (
    <>
      <ModalHeader title="오늘의 장면이 담겼어요" sub="선생님이 확인한 뒤 탄생 기록으로 남겨 드려요." onClose={onClose} />
      <div className="px-6 pt-3 pb-6">
        <p className="font-serif text-[18px] font-semibold">{get("scene_name") || "아직 이름이 없는 장면"}</p>
        <dl className="mt-3 grid grid-cols-[88px_1fr] gap-y-2 border-t border-raw-line pt-3">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-ink-3">{k}</dt>
              <dd className="min-w-0 break-words">{v || "비어 있어요"}</dd>
            </div>
          ))}
        </dl>
        <p className="hint mt-4">시연 화면이라 실제로 보내지는 않았어요.</p>
        <button type="button" onClick={onRestart} className="btn btn-fill mt-4 min-h-11 w-full">
          모두 비우고 처음으로
        </button>
      </div>
    </>
  );
}
