import { describe, expect, test } from "vitest";
import {
  formatLongDate,
  formatLongDateRange,
  formatMonthDay,
  formatMonthDayWithWeekday,
  formatPeriod,
  formatWeekdayShort,
} from "./format";

describe("format", () => {
  test("long-date-by-lang", () => {
    expect(formatLongDate("2026-09-05", "ko")).toBe("2026년 9월 5일");
    expect(formatLongDate("2026-09-05", "ja")).toBe("2026年9月5日");
    expect(formatLongDate("2026-09-05", "en")).toBe("Sep 5, 2026");
    expect(formatLongDate("2026-09-06T00:00:00+00:00", "ja")).toBe(
      "2026年9月6日",
    );
  });

  test("long-date-range-by-lang", () => {
    expect(formatLongDateRange("2026-02-28", "2026-03-01", "ko")).toBe(
      "2026년 2월 28일 ~ 2026년 3월 1일",
    );
    expect(formatLongDateRange("2026-02-28", "2026-03-01", "ja")).toBe(
      "2026年2月28日〜2026年3月1日",
    );
    expect(formatLongDateRange("2026-02-28", "2026-03-01", "en")).toBe(
      "Feb 28, 2026 – Mar 1, 2026",
    );
    expect(formatLongDateRange("2026-02-28", null, "en")).toBe("Feb 28, 2026");
    expect(formatLongDateRange("2026-02-28", "2026-02-28", "ko")).toBe(
      "2026년 2월 28일",
    );
  });

  test("weekday-short-by-lang", () => {
    // 2027-01-15는 금요일
    expect(formatWeekdayShort("2027-01-15", "ko")).toBe("금");
    expect(formatWeekdayShort("2027-01-15", "ja")).toBe("金");
    expect(formatWeekdayShort("2027-01-15", "en")).toBe("Fri");
  });

  test("month-day-with-weekday", () => {
    expect(formatMonthDayWithWeekday("2027-01-15", "ko")).toBe("1/15(금)");
    expect(formatMonthDayWithWeekday("2027-01-15", "ja")).toBe("1/15(金)");
    expect(formatMonthDayWithWeekday("2027-01-15", "en")).toBe("Fri, Jan 15");
  });
});

describe("월·일과 기간", () => {
  test("month-day-by-lang", () => {
    expect(formatMonthDay("2023-04-21", "ko")).toBe("4월 21일");
    expect(formatMonthDay("2023-04-21", "ko", { weekday: true })).toBe(
      "4월 21일 (금)",
    );
    expect(formatMonthDay("2023-04-21", "ko", { year: true })).toBe(
      "2023년 4월 21일",
    );
    expect(formatMonthDay("2023-04-21", "ja", { weekday: true })).toBe(
      "4月21日 (金)",
    );
    expect(formatMonthDay("2023-04-21", "en")).toBe("Apr 21");
    expect(formatMonthDay("2023-04-21", "en", { weekday: true })).toBe(
      "Fri, Apr 21",
    );
    expect(formatMonthDay("2023-04-21", "en", { year: true })).toBe(
      "Apr 21, 2023",
    );
  });

  test("period-by-lang", () => {
    expect(formatPeriod("2023-04-20", "2023-05-31", "ko")).toBe(
      "2023년 4월 20일 ~ 5월 31일",
    );
    expect(formatPeriod("2025-12-28", "2026-01-02", "ko")).toBe(
      "2025년 12월 28일 ~ 2026년 1월 2일",
    );
    expect(formatPeriod("2023-04-20", null, "ko")).toBe("2023년 4월 20일");
    expect(formatPeriod("2023-04-20", "2023-05-31", "ja")).toBe(
      "2023年4月20日〜5月31日",
    );
    expect(formatPeriod("2023-04-20", "2023-05-31", "en")).toBe(
      "Apr 20 – May 31, 2023",
    );
    expect(formatPeriod("2025-12-28", "2026-01-02", "en")).toBe(
      "Dec 28, 2025 – Jan 2, 2026",
    );
  });
});
