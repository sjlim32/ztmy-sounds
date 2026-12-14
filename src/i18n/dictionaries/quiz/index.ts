import type { Lang } from "@/i18n/locales";
import { quizKo, type QuizDictionary } from "./ko";
import { quizJa } from "./ja";
import { quizEn } from "./en";

export type { QuizDictionary };

/**
 * 언어별 quiz 묶음 — 이 묶음을 쓰는 모듈만 가져와서 그 페이지 JS에만 실린다
 * (사이트 공용 JS엔 common만 — I18nProvider). 화면에선 useText(quizDict).
 */
export const quizDict: Readonly<Record<Lang, QuizDictionary>> = {
  ko: quizKo,
  ja: quizJa,
  en: quizEn,
};
