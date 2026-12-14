import type { Lang } from "@/i18n/locales";
import { songDbKo, type SongDbDictionary } from "./ko";
import { songDbJa } from "./ja";
import { songDbEn } from "./en";

export type { SongDbDictionary };

/**
 * 언어별 songDb 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(songDbDict).
 */
export const songDbDict: Readonly<Record<Lang, SongDbDictionary>> = {
  ko: songDbKo,
  ja: songDbJa,
  en: songDbEn,
};
