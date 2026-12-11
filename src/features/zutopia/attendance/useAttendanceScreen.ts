"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { ZUTOPIA_SCROLL_CONTAINER_ID } from "@/features/zutopia/components/ZutopiaScrollArea";
import {
  parseScreenHash,
  resolveScreen,
  screenHash,
  type Screen,
} from "./screen";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

const readHash = () => window.location.hash;

/** pushState·replaceState는 hashchange를 내지 않아서 구독자에게 직접 알린다. */
function setHash(hash: string, mode: "push" | "replace") {
  const url = `${window.location.pathname}${window.location.search}${hash}`;
  if (mode === "push") history.pushState(null, "", url);
  else history.replaceState(null, "", url);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/**
 * 참전 기록 화면 — 주소 해시가 정답이다. 화면 이동(go)은 주소 기록에 남기고
 * (뒤로 가기로 돌아옴), 정정·코드 지우기(replace)는 남기지 않는다. 정적 HTML
 * 단계에선 빈 해시(첫 화면).
 */
export function useAttendanceScreen(state: {
  ready: boolean;
  attendedCount: number;
  heardCount: number;
}): {
  screen: Screen;
  code: string | null;
  go: (screen: Screen) => void;
  replace: (screen: Screen, code?: string | null) => void;
} {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const parsed = parseScreenHash(hash);
  const screen = resolveScreen(parsed.screen, state);

  // 갈 수 없는 화면이면 주소도 고친다(코드는 관리 화면에서만 남으므로 그대로 넘긴다).
  useEffect(() => {
    if (screen !== parsed.screen)
      setHash(screenHash(screen, parsed.code), "replace");
  }, [screen, parsed.screen, parsed.code]);

  // 화면을 옮기면 맨 위부터 — 페이지 스크롤 상자(ZUTOPIA <main>)가 그대로면 짧은 화면이
  // 아래로 스크롤된 채 열린다.
  const go = useCallback((next: Screen) => {
    setHash(screenHash(next), "push");
    document.getElementById(ZUTOPIA_SCROLL_CONTAINER_ID)?.scrollTo({ top: 0 });
  }, []);
  const replace = useCallback(
    (next: Screen, code?: string | null) =>
      setHash(screenHash(next, code), "replace"),
    [],
  );
  return { screen, code: parsed.code, go, replace };
}
