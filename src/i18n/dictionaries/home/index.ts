import type { Lang } from "@/i18n/locales";
import { homeKo, type HomeDictionary } from "./ko";
import { homeJa } from "./ja";
import { homeEn } from "./en";

export type { HomeDictionary };

/**
 * 언어별 home 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(homeDict).
 */
export const homeDict: Readonly<Record<Lang, HomeDictionary>> = {
  ko: homeKo,
  ja: homeJa,
  en: homeEn,
};
