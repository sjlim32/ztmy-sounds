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
