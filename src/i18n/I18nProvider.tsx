"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import type { Lang } from "./locales";
import { getDictionary, type Dictionary } from "./dictionaries";

interface I18nValue {
  lang: Lang;
  t: Dictionary;
}

const I18nContext = createContext<I18nValue>({
  lang: "ko",
  t: getDictionary("ko"),
});

/**
 * 페이지 언어와 사전 — 루트 레이아웃(SiteShell)이 넣는다. 사전에 함수 값이 있어
 * props로 넘기지 않고 세 사전을 모두 이 번들에 둔다(화면 문구라 작다).
 */
export function I18nProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ lang, t: getDictionary(lang) }), [lang]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
