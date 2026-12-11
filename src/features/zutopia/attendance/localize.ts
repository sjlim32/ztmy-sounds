import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { Lang } from "@/i18n/locales";
import {
  formatDayShow,
  localizeShowLabel,
} from "@/features/zutopia/lives/shows";
import { displayCity } from "@/features/zutopia/lives/region";

/**
 * 공연일 이름 — 한국어는 한국어 제목(없으면 원래 이름), 일본어는 원래 이름, 영어는 영어
 * 이름(없으면 원래 이름). 영수증(receipt-data)과 같은 규칙.
 */
export function unitTitle(unit: LiveUnit, lang: Lang): string {
  if (lang === "ja") return unit.title;
  if (lang === "en") return unit.titleEn ?? unit.title;
  return unit.titleKo ?? unit.title;
}

/**
 * 공연 지역 — 한국어는 한글 도시명, 일본어·영어는 원문(大阪 등). 원문이 없는 한국·해외
 * 도시(서울 등)는 지명 대응표(placeName), 표에도 없으면 한글 도시명. 온라인 공연은 그
 * 언어의 "온라인 라이브"(displayCity).
 */
export function unitPlace(unit: LiveUnit, lang: Lang): string {
  if (lang === "ko") return unit.city;
  return displayCity(unit.city, unit.regionOriginal, lang);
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
  const showLabel = localizeShowLabel(unit.showLabel, lang);
  return [unitPlace(unit, lang), formatDayShow(unit.dayNumber, showLabel)]
    .filter(Boolean)
    .join(separator);
}
