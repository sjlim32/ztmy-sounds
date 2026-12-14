import type { Lang } from "@/i18n/locales";
import { livesKo, type LivesDictionary } from "./ko";
import { livesJa } from "./ja";
import { livesEn } from "./en";

export type { LivesDictionary };

/**
 * 언어별 lives 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(livesDict).
 */
export const livesDict: Readonly<Record<Lang, LivesDictionary>> = {
  ko: livesKo,
  ja: livesJa,
  en: livesEn,
};
