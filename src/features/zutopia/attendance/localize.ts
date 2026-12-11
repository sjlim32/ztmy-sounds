import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { Lang } from "@/i18n/locales";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDayShow } from "@/features/zutopia/lives/shows";

/**
 * 공연일 이름 — 한국어는 한국어 제목(없으면 원래 이름), 일본어는 원래 이름, 영어는 영어
 * 이름(없으면 원래 이름). 영수증(receipt-data)과 같은 규칙.
 */
export function unitTitle(unit: LiveUnit, lang: Lang): string {
  if (lang === "ja") return unit.title;
  if (lang === "en") return unit.titleEn ?? unit.title;
  return unit.titleKo ?? unit.title;
}

/** 공연 지역 — 한국어는 한글 도시명, 일본어·영어는 원문(大阪 등, 없으면 한글 도시명). */
export function unitPlace(unit: LiveUnit, lang: Lang): string {
  return lang === "ko" ? unit.city : (unit.regionOriginal ?? unit.city);
}

/**
 * 공연일 덧붙임 — 지역 + 일차·회차("오사카 DAY 2 1회차"). 회차 이름이 없어 데이터가
 * 만든 "N회차"는 언어에 맞게(1回目·Show 1), 공연이 정한 이름(昼の部 등)은 그대로.
 */
export function unitDetail(
  unit: LiveUnit,
  lang: Lang,
  separator = " ",
): string {
  // lives/shows.ts가 이름 없는 회차에 붙인 한국어 "N회차"(한국어 사전과 같은 꼴)인지
  const number = Number(unit.showLabel?.match(/^\d+/)?.[0]);
  const generated =
    number > 0 &&
    unit.showLabel === getDictionary("ko").attendance.showNumber(number);
  const showLabel = generated
    ? getDictionary(lang).attendance.showNumber(number)
    : unit.showLabel;
  return [unitPlace(unit, lang), formatDayShow(unit.dayNumber, showLabel)]
    .filter(Boolean)
    .join(separator);
}
