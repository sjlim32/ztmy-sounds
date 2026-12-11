"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LANG_STORAGE_KEY, langRedirectTarget } from "./locales";

/**
 * 한국어 페이지 안 이동(next/link)으로 번역된 페이지에 들어왔을 때의 자동 이동 — 처음
 * 불러올 땐 셸의 인라인 스크립트(lang-redirect-script.ts)가 그리기 전에 옮기지만, 같은
 * 루트 레이아웃 안 이동에선 그 스크립트가 다시 돌지 않는다. 같은 규칙(langRedirectTarget)으로
 * 화면을 그린 뒤 한 번 옮긴다. 한국어 셸(SiteShell lang="ko")에만 둔다.
 */
export function LangRedirect() {
  const pathname = usePathname();
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(LANG_STORAGE_KEY);
    } catch {
      // 저장소를 못 읽으면 브라우저 언어로
    }
    const target = langRedirectTarget({
      path: pathname,
      search: window.location.search,
      hash: window.location.hash,
      saved,
      languages: navigator.languages ?? [],
      userAgent: navigator.userAgent,
    });
    if (target) window.location.replace(target);
  }, [pathname]);
  return null;
}
