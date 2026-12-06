"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DEMO_JOURNAL, DEMO_USER_NAME, type DemoComment, type JournalEntry, type Mood } from "./data";
import { DICT, isDemoLang, type DemoLang } from "./i18n";

/*
 * 시연 상태(브라우저 메모리). 버튼을 누르면 미리 만든 데모 데이터가 보이는 정도로만 움직여요.
 * 저장하지 않아서 새로고침하거나 "처음으로"를 누르면 처음 상태로 돌아가요. 언어만 브라우저에 기억해요.
 */

// ── 언어: 페이지를 옮겨도 유지되게 localStorage에 둬요 ─────────────────────

const LANG_KEY = "soj-demo-lang";
let langCache: DemoLang | null = null;
const langListeners = new Set<() => void>();

function readLang(): DemoLang {
  if (langCache) return langCache;
  try {
    const v = localStorage.getItem(LANG_KEY);
    langCache = isDemoLang(v) ? v : "ko";
  } catch {
    langCache = "ko";
  }
  return langCache;
}

function writeLang(v: DemoLang) {
  langCache = v;
  try {
    localStorage.setItem(LANG_KEY, v);
  } catch {
    // 개인 정보 보호 모드 등에서는 이번 방문 동안만 기억해요
  }
  for (const l of langListeners) l();
}

function subscribeLang(listener: () => void) {
  langListeners.add(listener);
  return () => {
    langListeners.delete(listener);
  };
}

// ── 시연 상태 ─────────────────────────────────────────────────────────────

export type PayMethod = "toss" | "paypal";
export type Booking = { ritualId: string; slotId: string; method: PayMethod; no: string };
/** 공개 원칙(11/28): 기본은 나만 보기 → 손님 신청 → 대표 승인 → 전시실 */
export type Publish = "private" | "pending" | "public";

type State = {
  user: { name: string; provider: string } | null;
  booking: Booking | null;
  uploads: number;
  received: boolean;
  publish: Publish;
  liked: Record<string, boolean>;
  comments: Record<string, DemoComment[]>;
  journal: Record<string, JournalEntry[]>;
  inquirySent: boolean;
  /** 오늘의 마음 체크(시작 전 · 끝난 뒤). 현장 태블릿 장면집 05 · 15번과 같은 문항이에요 */
  checkin: { before: Mood | null; after: Mood | null };
};

const INITIAL: State = {
  user: null,
  booking: null,
  uploads: 0,
  received: false,
  publish: "private",
  liked: {},
  comments: {},
  journal: DEMO_JOURNAL,
  inquirySent: false,
  checkin: { before: null, after: null },
};

type Action =
  | { type: "login"; provider: string }
  | { type: "logout" }
  | { type: "book"; booking: Booking }
  | { type: "upload" }
  | { type: "receive" }
  | { type: "publish"; to: Publish }
  | { type: "like"; id: string }
  | { type: "comment"; id: string; text: string }
  | { type: "journal"; id: string; entry: JournalEntry }
  | { type: "inquiry" }
  | { type: "check"; phase: "before" | "after"; mood: Mood }
  | { type: "checkAgain" }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "login":
      return { ...s, user: { name: DEMO_USER_NAME, provider: a.provider } };
    case "logout":
      return { ...s, user: null };
    case "book":
      return { ...s, booking: a.booking };
    case "upload":
      return { ...s, uploads: s.uploads + 1 };
    case "receive":
      return { ...s, received: true };
    case "publish":
      return { ...s, publish: a.to };
    case "like":
      return { ...s, liked: { ...s.liked, [a.id]: !s.liked[a.id] } };
    case "comment":
      return {
        ...s,
        comments: { ...s.comments, [a.id]: [...(s.comments[a.id] ?? []), { author: "윤*", text: a.text }] },
      };
    case "journal":
      return { ...s, journal: { ...s.journal, [a.id]: [a.entry, ...(s.journal[a.id] ?? [])] } };
    case "inquiry":
      return { ...s, inquirySent: true };
    case "check":
      // 시작 전을 다시 적으면 끝난 뒤 기록은 비워요(같은 방문의 짝이 맞아야 비교돼요)
      return {
        ...s,
        checkin: a.phase === "before" ? { before: a.mood, after: null } : { ...s.checkin, after: a.mood },
      };
    case "checkAgain":
      return { ...s, checkin: { before: null, after: null } };
    case "reset":
      return INITIAL;
  }
}

type DemoContext = {
  state: State;
  dispatch: (a: Action) => void;
  lang: DemoLang;
  setLang: (l: DemoLang) => void;
  t: (typeof DICT)[DemoLang];
  /** 로그인이 필요할 때 간편 가입 팝업을 띄우고, 로그인하면 next를 이어서 해요 */
  requireLogin: (next?: () => void) => void;
  loginOpen: boolean;
  closeLogin: () => void;
  finishLogin: (provider: string) => void;
};

const Ctx = createContext<DemoContext | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const lang = useSyncExternalStore(subscribeLang, readLang, () => "ko" as DemoLang);
  const [loginOpen, setLoginOpen] = useState(false);
  const next = useRef<(() => void) | undefined>(undefined);

  const requireLogin = useCallback(
    (then?: () => void) => {
      if (state.user) {
        then?.();
        return;
      }
      next.current = then;
      setLoginOpen(true);
    },
    [state.user],
  );

  const closeLogin = useCallback(() => {
    next.current = undefined;
    setLoginOpen(false);
  }, []);

  const finishLogin = useCallback((provider: string) => {
    dispatch({ type: "login", provider });
    setLoginOpen(false);
    const then = next.current;
    next.current = undefined;
    then?.();
  }, []);

  const value = useMemo<DemoContext>(
    () => ({
      state,
      dispatch,
      lang,
      setLang: writeLang,
      t: DICT[lang],
      requireLogin,
      loginOpen,
      closeLogin,
      finishLogin,
    }),
    [state, lang, requireLogin, loginOpen, closeLogin, finishLogin],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo는 /demo 레이아웃 안에서만 써요");
  return v;
}
