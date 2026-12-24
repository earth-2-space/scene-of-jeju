"use client";

import { useSyncExternalStore } from "react";
import { dropHidden, type Answers } from "./eco";

/*
 * 시연용 저장소. 적은 값은 지금 열린 탭(sessionStorage)에만 있고 서버로 보내지 않아요.
 * 2단계에서 Supabase 자동 저장을 붙일 때는 이 파일만 바꾸면 돼요.
 */

const KEY = "soj-workbook-eco";
const EMPTY: Answers = {};
let cache: Answers | null = null;
const listeners = new Set<() => void>();

function read(): Answers {
  if (cache) return cache;
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    cache = v && typeof v === "object" && !Array.isArray(v) ? (v as Answers) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export function replaceAnswers(next: Answers) {
  cache = next;
  try {
    if (Object.keys(next).length) sessionStorage.setItem(KEY, JSON.stringify(next));
    else sessionStorage.removeItem(KEY);
  } catch {
    // 저장이 막힌 브라우저에서는 새로고침 전까지만 기억해요
  }
  for (const l of listeners) l();
}

export function patchAnswers(patch: Answers) {
  replaceAnswers(dropHidden({ ...read(), ...patch }));
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useAnswers(): Answers {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
