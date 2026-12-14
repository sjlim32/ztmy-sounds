import type { Lang } from "@/i18n/locales";
import { statsKo, type StatsDictionary } from "./ko";
import { statsJa } from "./ja";
import { statsEn } from "./en";

export type { StatsDictionary };

/**
 * 언어별 stats 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(statsDict).
 */
export const statsDict: Readonly<Record<Lang, StatsDictionary>> = {
  ko: statsKo,
  ja: statsJa,
  en: statsEn,
};
