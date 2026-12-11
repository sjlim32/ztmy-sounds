"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "./I18nProvider";
import { stripLangPrefix, type Lang } from "./locales";

/**
 * 지금 페이지의 언어와 언어 접두어를 뗀 경로(/ja/zutopia/attendance →
 * /zutopia/attendance). 사이트 셸(머리·메뉴)은 경로를 이 값으로 비교한다.
 */
export function useSitePath(): { lang: Lang; path: string } {
  const { lang } = useI18n();
  return { lang, path: stripLangPrefix(usePathname()) };
}
