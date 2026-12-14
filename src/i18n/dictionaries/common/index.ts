import type { Lang } from "@/i18n/locales";
import { commonKo, type CommonDictionary } from "./ko";
import { commonJa } from "./ja";
import { commonEn } from "./en";

export type { CommonDictionary };

/**
 * 언어별 common 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(commonDict).
 */
export const commonDict: Readonly<Record<Lang, CommonDictionary>> = {
  ko: commonKo,
  ja: commonJa,
  en: commonEn,
};
