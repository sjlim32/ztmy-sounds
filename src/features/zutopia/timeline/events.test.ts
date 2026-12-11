import { describe, expect, test } from "vitest";
import {
  assignLanes,
  buildTimelineEvents,
  dateToOffset,
  timelineRange,
  countByYear,
  latestDate,
  liveSummary,
  showsByYear,
  type TimelineEvent,
} from "@/features/zutopia/timeline/events";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { getDictionary } from "@/i18n/dictionaries";

function unit(
  liveId: string,
  date: string,
  tourId: string | null = null,
  type: LiveUnit["type"] = tourId ? "CONCERT" : "FESTIVAL",
): LiveUnit {
  return {
    id: `${liveId}:${date}`,
    liveId,
    date,
    type,
    title: `${tourId ?? liveId}-ja`,
    titleKo: `${tourId ?? liveId}-ko`,
    city: "서울",
    tourId,
    dayNumber: null,
    href: `/zutopia/lives/${tourId ?? liveId}`,
    songIds: [],
    imageUrl: null,
    groupImageUrl: `${tourId ?? liveId}.webp`,
  };
}

function ev(id: string, date: string, endDate: string | null = null) {
  return {
    id,
    kind: "song",
    date,
    endDate,
    label: id,
    subLabel: null,
    href: null,
    unitIds: [],
    newSongCount: 0,
    imageUrl: null,
    tag: null,
    upcoming: false,
    liveGroup: null,
    showDates: [],
  } satisfies TimelineEvent;
}

const song = (
  id: string,
  releaseDate: string,
  unreleased = false,
  albumIds: string[] = [],
) => ({
  id,
  slug: `${id}-slug`,
  title: `${id}-ja`,
  titleKo: `${id}-ko`,
  releaseDate,
  unreleased,
  collab: false,
  albumIds,
  coverSrc: `${id}.webp`,
});

describe("buildTimelineEvents", () => {
  test("투어 단위들은 기간 이벤트 하나", () => {
    const events = buildTimelineEvents({
      songs: [],
      albums: [],
      units: [
        unit("c", "2026-06-18", "tour"),
        unit("b", "2026-03-14", "tour"),
        unit("a", "2026-02-28", "tour"),
      ],
    });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      kind: "live",
      date: "2026-02-28",
      endDate: "2026-06-18",
      label: "tour-ko",
      href: "/zutopia/lives/tour",
    });
    expect(events[0].unitIds).toHaveLength(3);
    expect(events[0].imageUrl).toBe("tour.webp");
  });

  test("투어 아닌 이틀 공연은 공연 하나, 하루 공연은 끝 날짜 없음", () => {
    const events = buildTimelineEvents({
      songs: [],
      albums: [],
      units: [
        unit("two", "2025-05-02"),
        unit("two", "2025-05-01"),
        unit("one", "2024-08-10"),
      ],
    });
    expect(events.map((e) => [e.date, e.endDate])).toEqual([
      ["2024-08-10", null],
      ["2025-05-01", "2025-05-02"],
    ]);
  });

  test("미공개곡은 빠지고, 곡·앨범 링크는 상세로", () => {
    const events = buildTimelineEvents({
      songs: [song("s1", "2018-06-04"), song("s2", "2020-01-01", true)],
      albums: [
        {
          id: "al",
          slug: "al-slug",
          title: "al-ja",
          titleKo: "al-ko",
          releaseDate: "2019-10-30",
          coverSrc: "al.webp",
          typeLabel: "미니 1집",
        },
      ],
      units: [],
    });
    expect(events.map((e) => e.id)).toEqual(["song:s1", "album:al"]);
    expect(events[0]).toMatchObject({
      label: "s1-ko",
      subLabel: "s1-ja",
      href: "/zutopia/songs?song=s1-slug",
    });
    expect(events[1].href).toBe("/zutopia/albums?album=al-slug");
    expect(events[0].imageUrl).toBe("s1.webp");
    expect(events[1]).toMatchObject({
      label: "al-ko",
      subLabel: "al-ja",
      imageUrl: "al.webp",
      tag: "미니 1집",
    });
  });

  test('협업곡은 남기고 "협업" 태그, 다른 곡은 태그 없음', () => {
    const events = buildTimelineEvents({
      songs: [
        song("s1", "2018-06-04"),
        { ...song("c", "2021-05-31"), collab: true },
      ],
      albums: [],
      units: [],
    });
    expect(events.map((e) => [e.id, e.tag])).toEqual([
      ["song:s1", null],
      ["song:c", "협업"],
    ]);
  });

  test("날짜순, 같은 날은 앨범 → 곡 → 공연", () => {
    const events = buildTimelineEvents({
      songs: [song("s", "2020-01-01")],
      albums: [
        {
          id: "al",
          slug: "al",
          title: "al",
          titleKo: "al",
          releaseDate: "2020-01-01",
          coverSrc: null,
          typeLabel: "EP 1집",
        },
      ],
      units: [unit("f", "2020-01-01"), unit("g", "2019-01-01")],
    });
    expect(events.map((e) => e.id)).toEqual([
      "live:g",
      "album:al",
      "song:s",
      "live:f",
    ]);
  });
});

test("앨범과 같은 날 나온 수록곡은 앨범 일정 하나로 합친다", () => {
  const album = {
    id: "al",
    slug: "al",
    title: "al",
    titleKo: "al",
    releaseDate: "2020-01-01",
    coverSrc: null,
    typeLabel: "정규 1집",
  };
  const events = buildTimelineEvents({
    songs: [
      song("single", "2019-06-01", false, ["al"]),
      song("t1", "2020-01-01", false, ["al"]),
      song("t2", "2020-01-01", false, ["al"]),
      song("other", "2020-01-01", false, []),
    ],
    albums: [album],
    units: [],
  });
  expect(events.map((e) => e.id)).toEqual([
    "song:single",
    "album:al",
    "song:other",
  ]);
  expect(events[1].newSongCount).toBe(2);
});

test("한국어 제목이 없거나 원어와 같으면 원어만", () => {
  const events = buildTimelineEvents({
    songs: [
      { ...song("a", "2020-01-01"), titleKo: null },
      { ...song("b", "2020-02-01"), titleKo: "b-ja" },
    ],
    albums: [],
    units: [],
  });
  expect(events.map((e) => [e.label, e.subLabel])).toEqual([
    ["a-ja", null],
    ["b-ja", null],
  ]);
});

describe("dateToOffset", () => {
  test("날짜 차이 × 배율", () => {
    expect(dateToOffset("2026-01-11", "2026-01-01", 2)).toBe(20);
    expect(dateToOffset("2025-01-01", "2024-01-01", 1)).toBe(366);
  });
});

describe("assignLanes", () => {
  test("같은 날 이벤트는 다른 줄", () => {
    const lanes = assignLanes(
      [ev("a", "2020-01-01"), ev("b", "2020-01-01"), ev("c", "2020-06-01")],
      14,
    );
    expect(lanes.get("a")).not.toBe(lanes.get("b"));
    expect(lanes.get("c")).toBe(0);
  });

  test("기간 이벤트는 끝날 때까지 그 줄을 차지한다", () => {
    const lanes = assignLanes(
      [
        ev("tour", "2020-01-01", "2020-06-30"),
        ev("mid", "2020-03-01"),
        ev("after", "2020-08-01"),
      ],
      14,
    );
    expect(lanes.get("tour")).toBe(0);
    expect(lanes.get("mid")).toBe(1);
    expect(lanes.get("after")).toBe(0);
  });
});

describe("timelineRange", () => {
  test("첫 해 1월 1일부터 마지막 일정 다음 해 1월 1일까지", () => {
    expect(
      timelineRange([
        ev("a", "2018-06-04"),
        ev("b", "2020-03-01", "2021-02-01"),
      ]),
    ).toEqual({
      start: "2018-01-01",
      end: "2022-01-01",
      years: ["2018", "2019", "2020", "2021"],
    });
  });
});

describe("countByYear", () => {
  test("해마다 종류별 수(시작일 기준)", () => {
    const events = [
      ev("a", "2020-01-01"),
      { ...ev("b", "2020-05-01"), kind: "album" as const },
      { ...ev("c", "2020-12-20", "2021-02-01"), kind: "live" as const },
      ev("d", "2021-03-01"),
    ];
    expect(countByYear(events)).toEqual({
      "2020": { song: 1, album: 1, live: 1 },
      "2021": { song: 1, album: 0, live: 0 },
    });
  });
});

describe("예정 일정", () => {
  test("예정 공연일만 있는 공연, 오늘 뒤 발매일은 upcoming", () => {
    const events = buildTimelineEvents({
      songs: [song("future", "2027-01-10"), song("past", "2026-01-10")],
      albums: [],
      units: [unit("done", "2026-10-01")],
      upcomingUnits: [unit("next", "2026-12-24")],
      today: "2026-11-05",
    });
    const flags = Object.fromEntries(events.map((e) => [e.id, e.upcoming]));
    expect(flags).toEqual({
      "song:past": false,
      "live:done": false,
      "live:next": true,
      "song:future": true,
    });
  });

  test("진행 중인 투어(지난 + 예정 공연일)는 한 일정, 예정 아님, 끝날 = 마지막 예정일", () => {
    const [event] = buildTimelineEvents({
      songs: [],
      albums: [],
      units: [unit("a", "2026-10-01", "tour")],
      upcomingUnits: [unit("b", "2026-12-01", "tour")],
      today: "2026-11-05",
    });
    expect(event).toMatchObject({
      date: "2026-10-01",
      endDate: "2026-12-01",
      upcoming: false,
    });
    // 빌드 뒤에 지나 체크된 공연일도 "내가 간 공연"으로 맞춰 볼 수 있게 전부
    expect(event.unitIds).toEqual(["a:2026-10-01", "b:2026-12-01"]);
  });
});

describe("latestDate", () => {
  test("가장 늦은 날짜(기간이면 끝날)", () => {
    expect(
      latestDate([ev("a", "2020-01-01", "2021-05-01"), ev("b", "2021-03-01")]),
    ).toBe("2021-05-01");
  });
});

describe("공연 묶음과 횟수", () => {
  const events = buildTimelineEvents({
    songs: [],
    albums: [],
    units: [
      unit("t2", "2026-03-01", "tour"),
      unit("t1", "2026-02-28", "tour"),
      unit("solo", "2025-05-02", null, "CONCERT"),
      unit("solo", "2025-05-01", null, "CONCERT"),
      unit("fes", "2025-08-01", null, "FESTIVAL"),
      unit("ev", "2024-01-01", null, "EVENT"),
    ],
    upcomingUnits: [unit("t3", "2026-12-01", "tour")],
    today: "2026-11-05",
  });

  test("투어·단독 콘서트는 단콘, 공연일 수를 지난/예정으로 나눠 센다", () => {
    const tour = events.find((e) => e.id === "live:tour")!;
    expect(tour).toMatchObject({ liveGroup: "concert", tag: "단콘" });
    expect(tour.showDates).toEqual([
      { date: "2026-02-28", upcoming: false },
      { date: "2026-03-01", upcoming: false },
      { date: "2026-12-01", upcoming: true },
    ]);
    expect(events.find((e) => e.id === "live:solo")).toMatchObject({
      liveGroup: "concert",
    });
    expect(events.find((e) => e.id === "live:solo")?.showDates).toHaveLength(2);
    expect(events.find((e) => e.id === "live:fes")?.tag).toBe("페스티벌");
    expect(events.find((e) => e.id === "live:ev")?.tag).toBe("이벤트");
  });

  test("총 공연 횟수 = 투어 공연일 + 그 밖 공연일(지난 것), 묶음별·예정 따로", () => {
    expect(liveSummary(events)).toEqual({
      total: 6,
      concert: 4,
      festival: 1,
      event: 1,
      upcoming: 1,
    });
  });
});

describe("해 요약 공연 수", () => {
  const online = { ...unit("on", "2025-06-01", null, "EVENT"), online: true };
  const events = buildTimelineEvents({
    songs: [],
    albums: [],
    units: [
      // 해를 넘기는 투어 — 공연일마다 자기 해에 들어가야 한다.
      unit("t1", "2024-12-20", "tour"),
      unit("t2", "2025-01-10", "tour"),
      unit("t3", "2025-02-01", "tour"),
      unit("fes", "2025-08-01", null, "FESTIVAL"),
      online,
    ],
    upcomingUnits: [unit("t4", "2026-12-01", "tour2")],
    today: "2026-11-05",
  });

  test("공연일 하나당 1, 그 공연일 날짜의 해 — 온라인·예정 제외(통계와 같은 기준)", () => {
    expect(showsByYear(events)).toEqual({ "2024": 1, "2025": 3 });
  });

  test("총 공연 횟수도 온라인 공연은 빼고 센다", () => {
    expect(liveSummary(events)).toMatchObject({ total: 4, upcoming: 1 });
  });

  test("곡·앨범과 같은 줄의 일정 수는 시작일의 해 기준", () => {
    expect(countByYear(events)["2024"].live).toBe(1);
  });
});

describe("buildTimelineEvents 언어별", () => {
  test("timeline-events-by-lang", () => {
    const input = {
      songs: [{ ...song("s", "2020-01-01"), titleEn: "s-en", collab: true }],
      albums: [],
      units: [{ ...unit("c", "2026-06-18", "tour"), titleEn: "tour-en" }],
    };
    const en = buildTimelineEvents(input, "en");
    const enLive = en.find((event) => event.kind === "live")!;
    expect(enLive.label).toBe("tour-en");
    expect(enLive.tag).toBe(getDictionary("en").timeline.liveGroup.concert);
    expect(enLive.href).toBe("/en/zutopia/lives/tour");
    const enSong = en.find((event) => event.kind === "song")!;
    expect(enSong).toMatchObject({ label: "s-en", subLabel: "s-ja" });
    expect(enSong.tag).toBe(getDictionary("en").songDb.collabBadge);
    expect(enSong.href).toBe("/en/zutopia/songs?song=s-slug");
    const jaSong = buildTimelineEvents(input, "ja").find(
      (event) => event.kind === "song",
    )!;
    expect(jaSong).toMatchObject({ label: "s-ja", subLabel: "s-en" });
    // 한국어는 그대로 — 한글 제목 먼저, 원제 병기, 주소 앞에 언어 없음.
    const ko = buildTimelineEvents(input);
    expect(ko.find((event) => event.kind === "song")).toMatchObject({
      label: "s-ko",
      subLabel: "s-ja",
      tag: "협업",
      href: "/zutopia/songs?song=s-slug",
    });
    expect(ko.find((event) => event.kind === "live")!.tag).toBe("단콘");
  });
});
