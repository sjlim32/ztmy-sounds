import { describe, expect, test } from "vitest";
import {
  formatDaysAgo,
  formatLiveAgo,
  liveRecency,
  toSongLiveSummaries,
} from "@/features/zutopia/live-history/summary";
import type {
  LiveHistory,
  LiveUnit,
} from "@/features/zutopia/live-history/types";

function unit(overrides: Partial<LiveUnit> & { id: string }): LiveUnit {
  return {
    liveId: overrides.id.split(":")[0],
    date: "2026-03-14",
    type: "CONCERT",
    title: "ZUTOMAYO INTENSE II",
    titleKo: "즛토마요 인텐스 II",
    city: "서울",
    tourId: null,
    dayNumber: null,
    href: "/zutopia/lives/zomcra",
    songIds: [],
    imageUrl: null,
    groupImageUrl: null,
    ...overrides,
  };
}

describe("toSongLiveSummaries", () => {
  const history: LiveHistory = {
    upcoming: [],
    units: [
      unit({ id: "L:2026-03-14", tourId: "t1", dayNumber: 1 }),
      unit({
        id: "F:2025-08-16",
        date: "2025-08-16",
        type: "FESTIVAL",
        title: "SUMMER SONIC 2025",
        titleKo: null,
        city: "도쿄",
        href: "/zutopia/lives/sumso",
      }),
    ],
    statsBySongId: {
      s1: {
        count: 41,
        lastUnitId: "L:2026-03-14",
        firstUnitId: "F:2025-08-16",
      },
      s2: {
        count: 18,
        lastUnitId: "F:2025-08-16",
        firstUnitId: "F:2025-08-16",
      },
    },
  };

  test("공연명은 한국어 제목, 도시·DAY는 detail로 따로", () => {
    const summaries = toSongLiveSummaries(["s1", "s2"], history, {});
    expect(summaries.s1).toEqual({
      count: 41,
      last: {
        title: "즛토마요 인텐스 II",
        detail: "서울 DAY 1",
        date: "2026-03-14",
        href: "/zutopia/lives/zomcra",
      },
      first: {
        title: "SUMMER SONIC 2025",
        detail: "도쿄",
        date: "2025-08-16",
        href: "/zutopia/lives/sumso",
      },
    });
    expect(summaries.s2.last.title).toBe("SUMMER SONIC 2025");
  });

  test("어레인지 곡은 원곡 기록을 받는다", () => {
    const summaries = toSongLiveSummaries(["a1"], history, { a1: "s1" });
    expect(summaries.a1).toEqual(toSongLiveSummaries(["s1"], history, {}).s1);
  });

  test("기록 없는 곡은 키가 없다", () => {
    expect(toSongLiveSummaries(["none"], history, {})).toEqual({});
  });
});

describe("formatDaysAgo", () => {
  test("지난 일수, 오늘이면 '오늘'", () => {
    expect(formatDaysAgo("2026-03-14", "2026-11-05")).toBe("236일 전");
    expect(formatDaysAgo("2026-11-05", "2026-11-05")).toBe("오늘");
  });
});

describe("formatLiveAgo", () => {
  test("1년 안은 일수, 넘으면 달력으로 센 년·개월", () => {
    expect(formatLiveAgo("2026-12-04", "2026-12-04")).toBe("오늘");
    expect(formatLiveAgo("2026-10-11", "2026-12-04")).toBe("54일 전");
    expect(formatLiveAgo("2019-04-12", "2026-12-04")).toBe("7년 7개월 전");
    expect(formatLiveAgo("2024-12-04", "2026-12-04")).toBe("2년 전");
    // 날이 덜 찼으면 그달은 세지 않는다
    expect(formatLiveAgo("2024-12-05", "2026-12-04")).toBe("1년 11개월 전");
  });
});

describe("liveRecency", () => {
  test("90일 이내 · 1년 이내 · 그 이상", () => {
    expect(liveRecency("2026-09-05", "2026-12-04")).toBe("recent");
    expect(liveRecency("2026-09-04", "2026-12-04")).toBe("year");
    expect(liveRecency("2025-12-04", "2026-12-04")).toBe("year");
    expect(liveRecency("2025-12-03", "2026-12-04")).toBe("old");
  });
});

describe("라이브 기록 언어별", () => {
  test("format-live-ago-by-lang", () => {
    expect(formatLiveAgo("2026-03-14", "2026-03-14", "ja")).toBe("今日");
    expect(formatLiveAgo("2026-03-01", "2026-03-14", "en")).toBe("13 days ago");
    expect(formatLiveAgo("2018-08-01", "2026-03-14", "ja")).toBe("7年7か月前");
    expect(formatDaysAgo("2026-03-01", "2026-03-14", "ja")).toBe("13日前");
    expect(formatLiveAgo("2026-03-01", "2026-03-14")).toBe("13일 전");
  });

  test("song-live-summary-by-lang", () => {
    const history: LiveHistory = {
      upcoming: [],
      units: [
        unit({
          id: "L:2026-03-14",
          titleEn: "ZUTOMAYO INTENSE II EN",
          city: "서울",
          regionOriginal: null,
          dayNumber: 1,
        }),
      ],
      statsBySongId: {
        s1: {
          count: 1,
          lastUnitId: "L:2026-03-14",
          firstUnitId: "L:2026-03-14",
        },
      },
    };
    const ja = toSongLiveSummaries(["s1"], history, {}, "ja").s1.last;
    expect(ja.title).toBe("ZUTOMAYO INTENSE II");
    expect(ja.href).toBe("/ja/zutopia/lives/zomcra");
    const en = toSongLiveSummaries(["s1"], history, {}, "en").s1.last;
    expect(en.title).toBe("ZUTOMAYO INTENSE II EN");
    expect(en.detail).toBe("Seoul DAY 1");
    const ko = toSongLiveSummaries(["s1"], history, {}).s1.last;
    expect(ko).toMatchObject({
      title: "즛토마요 인텐스 II",
      detail: "서울 DAY 1",
      href: "/zutopia/lives/zomcra",
    });
  });
});
