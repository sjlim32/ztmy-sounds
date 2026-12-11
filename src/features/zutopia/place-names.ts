import type { Lang } from "@/i18n/locales";
import { splitParenSuffix } from "@/lib/split-paren-suffix";

/**
 * 공연 지역·공연장 이름을 언어에 맞게 고른다. DB 값은 대개 "原名 (한글)" 꼴이라
 * 일본어·영어는 괄호 앞 원문, 한국어는 괄호 안 한글을 쓴다. 괄호 없는 한글 값(한국·태국
 * 등 해외 공연)은 아래 표로 옮기고, 표에 없으면 값 그대로 — 새 해외 공연이 생기면 표에
 * 더한다(빌드 결과 한글 훑기로 확인, docs/CONVENTIONS.md "다국어").
 */
export const KOREAN_PLACE_NAMES: Readonly<
  Record<string, { ja: string; en: string }>
> = {
  서울: { ja: "ソウル", en: "Seoul" },
  인천: { ja: "仁川", en: "Incheon" },
  방콕: { ja: "バンコク", en: "Bangkok" },
  싱가포르: { ja: "シンガポール", en: "Singapore" },
  "고려대학교 화정체육관": {
    ja: "高麗大学校 化汀体育館",
    en: "Korea University Hwajeong Gymnasium",
  },
};

const HANGUL = /[가-힣]/;

/** 한글이 들어 있는지 — DB 값 "原名 (한글)"의 괄호가 한글 이름인지 가린다. */
export function hasHangul(text: string): boolean {
  return HANGUL.test(text);
}

export function placeName(value: string, lang: Lang): string {
  const { main, suffix } = splitParenSuffix(value);
  const gloss = suffix && HANGUL.test(suffix) ? suffix : null;
  if (lang === "ko") return gloss ?? value;
  if (gloss) return main;
  return KOREAN_PLACE_NAMES[value]?.[lang] ?? value;
}

/**
 * 공연장 표시 이름 — 한국어는 괄호 안 한국어 이름(없으면 값), 일본어·영어는 괄호 앞 원어를
 * 고른 뒤 괄호 없는 한글 공연장(고려대학교 화정체육관 등)은 대응표로. 영문 병기 괄호
 * ("Kアリーナ横浜 (K-Arena Yokohama)")는 괄호 앞만.
 */
export function venueText(venue: string, lang: Lang): string {
  const { main, suffix } = splitParenSuffix(venue);
  if (lang === "ko") return suffix ?? main;
  return placeName(main, lang);
}

/** lives.country(한글) → 언어별 나라 이름. 표에 없으면 값 그대로. */
export const COUNTRY_NAMES: Readonly<
  Record<string, { ja: string; en: string }>
> = {
  일본: { ja: "日本", en: "Japan" },
  한국: { ja: "韓国", en: "South Korea" },
  대만: { ja: "台湾", en: "Taiwan" },
  중국: { ja: "中国", en: "China" },
  태국: { ja: "タイ", en: "Thailand" },
  싱가포르: { ja: "シンガポール", en: "Singapore" },
};

export function countryName(country: string, lang: Lang): string {
  if (lang === "ko") return country;
  return COUNTRY_NAMES[country]?.[lang] ?? country;
}

/** 한국 공연인지(lives.country가 "한국") — 내한 표시. */
export function isKorea(country: string | null | undefined): boolean {
  return country === "한국";
}

/** 일본 공연인지(lives.country가 "일본") — 통계의 해외 공연 가르기. */
export function isJapan(country: string | null | undefined): boolean {
  return country === "일본";
}
