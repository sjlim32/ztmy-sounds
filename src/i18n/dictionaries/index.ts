// 전체 사전(3개 언어 × 모든 묶음)은 서버(페이지 생성) 전용 — 화면 컴포넌트는 묶음별 `<묶음>Dict`를 쓴다.
import "server-only";
import type { Lang } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";

/** 사전 타입 — 한국어 사전이 기준. */
export type Dictionary = typeof ko;
export type CommonDictionary = Dictionary["common"];

export const DICTIONARIES: Readonly<Record<Lang, Dictionary>> = { ko, ja, en };

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}
