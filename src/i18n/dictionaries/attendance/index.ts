import type { Lang } from "@/i18n/locales";
import { attendanceKo, type AttendanceDictionary } from "./ko";
import { attendanceJa } from "./ja";
import { attendanceEn } from "./en";

export type { AttendanceDictionary };

/**
 * 언어별 attendance 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(attendanceDict).
 */
export const attendanceDict: Readonly<Record<Lang, AttendanceDictionary>> = {
  ko: attendanceKo,
  ja: attendanceJa,
  en: attendanceEn,
};
