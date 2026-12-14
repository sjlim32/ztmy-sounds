import type { Lang } from "@/i18n/locales";
import { pagesKo, type PagesDictionary } from "./ko";
import { pagesJa } from "./ja";
import { pagesEn } from "./en";

export type { PagesDictionary };

/**
 * 언어별 pages 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(pagesDict).
 */
export const pagesDict: Readonly<Record<Lang, PagesDictionary>> = {
  ko: pagesKo,
  ja: pagesJa,
  en: pagesEn,
};
