import { weekdayIndex } from "@/lib/ymd";
import { getDictionary } from "./dictionaries";
import type { Lang } from "./locales";

/**
 * 언어별 날짜 꼴 — 꼴 자체는 사전(common.longDate 등)에 두고 여기선 날짜를 나눠 넘긴다.
 * "YYYY-MM-DD"(뒤에 "T…"가 붙은 타임스탬프도 날짜 부분만)를 받는다. 시간대 영향 없음.
 */
function dateParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split("T")[0].split("-").map(Number);
  return [y, m, d];
}

/** ko "2026년 9월 5일", ja "2026年9月5日", en "Sep 5, 2026" */
export function formatLongDate(iso: string, lang: Lang): string {
  return getDictionary(lang).common.longDate(...dateParts(iso));
}

/** 같은 날이거나 끝이 없으면 하루, 아니면 범위(ko "A ~ B", ja "A〜B", en "A – B"). */
export function formatLongDateRange(
  start: string,
  end: string | null,
  lang: Lang,
): string {
  const from = formatLongDate(start, lang);
  if (!end || end.split("T")[0] === start.split("T")[0]) return from;
  return getDictionary(lang).common.dateRange(from, formatLongDate(end, lang));
}

/** ko "금", ja "金", en "Fri" */
export function formatWeekdayShort(iso: string, lang: Lang): string {
  return getDictionary(lang).common.weekdays[weekdayIndex(iso.split("T")[0])];
}

/** ko·ja "1/15(금)", en "Fri, Jan 15" */
export function formatMonthDayWithWeekday(iso: string, lang: Lang): string {
  const [, m, d] = dateParts(iso);
  return getDictionary(lang).common.monthDayWeekday(
    m,
    d,
    formatWeekdayShort(iso, lang),
  );
}

/** ko "4월 21일"(year → "2023년 4월 21일", weekday → "4월 21일 (금)"), ja "4月21日", en "Apr 21"/"Fri, Apr 21". */
export function formatMonthDay(
  iso: string,
  lang: Lang,
  { year = false, weekday = false }: { year?: boolean; weekday?: boolean } = {},
): string {
  const common = getDictionary(lang).common;
  const [y, m, d] = dateParts(iso);
  const monthDay = common.monthDay(m, d);
  const text = year ? common.withYear(y, monthDay) : monthDay;
  return weekday
    ? common.withWeekday(text, formatWeekdayShort(iso, lang))
    : text;
}

/**
 * 기간 — 같은 해면 연도는 한 번(ko "2023년 4월 20일 ~ 5월 31일", en "Apr 20 – May 31, 2023"),
 * 해를 넘기면 양쪽 긴 날짜, 끝이 없거나 같은 날이면 하루.
 */
export function formatPeriod(
  start: string,
  end: string | null,
  lang: Lang,
): string {
  if (!end || end.split("T")[0] === start.split("T")[0])
    return formatLongDate(start, lang);
  const [y1, m1, d1] = dateParts(start);
  const [y2, m2, d2] = dateParts(end);
  const common = getDictionary(lang).common;
  if (y1 !== y2) return formatLongDateRange(start, end, lang);
  return common.periodSameYear(
    y1,
    common.monthDay(m1, d1),
    common.monthDay(m2, d2),
  );
}
