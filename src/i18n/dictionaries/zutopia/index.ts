import type { Lang } from "@/i18n/locales";
import { zutopiaKo, type ZutopiaDictionary } from "./ko";
import { zutopiaJa } from "./ja";
import { zutopiaEn } from "./en";

export type { ZutopiaDictionary };

/**
 * 언어별 zutopia 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(zutopiaDict).
 */
export const zutopiaDict: Readonly<Record<Lang, ZutopiaDictionary>> = {
  ko: zutopiaKo,
  ja: zutopiaJa,
  en: zutopiaEn,
};
