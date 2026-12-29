"use client";

import { useEffect, useState } from "react";

/** 왼쪽 메뉴 뱃지 숫자. 일정 간격, 창으로 돌아올 때, 화면이 창 이벤트로 알릴 때 다시 읽어요. */
export function useBadgeCount(
  read: () => Promise<{ data: number } | { error: string }>,
  eventName: string,
  interval: number,
): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    let running = false;

    async function check() {
      if (running || document.hidden) return;
      running = true;
      try {
        const res = await read();
        if (alive && "data" in res) setCount(res.data);
      } catch {
        // 잠깐 끊긴 것이면 다음 차례에 다시 읽어요
      } finally {
        running = false;
      }
    }

    void check();
    const id = setInterval(check, interval);
    document.addEventListener("visibilitychange", check);
    window.addEventListener(eventName, check);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener(eventName, check);
    };
  }, [read, eventName, interval]);

  return count;
}
