import type { Lang } from "@/i18n/locales";
import { timelineKo, type TimelineDictionary } from "./ko";
import { timelineJa } from "./ja";
import { timelineEn } from "./en";

export type { TimelineDictionary };

/**
 * 언어별 timeline 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(timelineDict).
 */
export const timelineDict: Readonly<Record<Lang, TimelineDictionary>> = {
  ko: timelineKo,
  ja: timelineJa,
  en: timelineEn,
};
