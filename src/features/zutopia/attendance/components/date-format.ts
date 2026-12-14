import { weekdayIndex } from "@/lib/ymd";
import { commonDict } from "@/i18n/dictionaries/common";
import type { Lang } from "@/i18n/locales";

/**
 * "2026-03-14" → "2026.03.14 (토)"(일본어 "土", 영어 "Sat") — 날짜 문자열 그대로 UTC로
 * 읽어 시간대 영향이 없다. 요일 이름은 사전 common.weekdays(일요일부터).
 */
export function formatDateWithWeekday(date: string, lang: Lang = "ko"): string {
  const weekdays = commonDict[lang].weekdays;
  return `${date.slice(0, 10).replaceAll("-", ".")} (${weekdays[weekdayIndex(date)]})`;
}
