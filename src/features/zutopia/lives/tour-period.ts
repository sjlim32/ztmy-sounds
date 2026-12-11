import { formatPeriod } from "@/i18n/format";
import type { Lang } from "@/i18n/locales";

/**
 * 투어 상세 정보 카드의 기간 — "2023년 4월 20일 ~ 5월 31일". 해가 같으면 연도는 맨 앞에만,
 * 해를 넘기면 양쪽 다. 끝 날짜가 없거나 같은 날이면 하루만(i18n/format.formatPeriod).
 */
export function formatTourPeriod(
  start: string,
  end: string | null,
  lang: Lang = "ko",
): string {
  return formatPeriod(start, end, lang);
}
