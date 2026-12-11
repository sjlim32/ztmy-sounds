import { describe, expect, test } from "vitest";
import {
  addDays,
  buildLiveUnits,
  hasTrackGap,
  buildSongLiveStats,
  buildUpcomingUnits,
  inPersonUnits,
} from "@/features/zutopia/live-history/units";
import type {
  RawLive,
  RawSetlistRow,
  RawTour,
} from "@/features/zutopia/live-history/types";

const TODAY = "2026-11-05";

function live(overrides: Partial<RawLive> & { id: string }): RawLive {
  return {
    slug: overrides.id,
    tour_id: null,
    title: `title-${overrides.id}`,
    title_ko: null,
    type: "CONCERT",
    start_date: "2024-06-15",
    end_date: null,
    live_date: null,
    region: "서울",
    icon_image_url: null,
    poster_image_url: null,
    ...overrides,
  };
}

function row(
  song_id: string,
  where: { live_id?: string; tour_id?: string },
  day_number: number | null = null,
): RawSetlistRow {
  return {
    live_id: where.live_id ?? null,
    tour_id: where.tour_id ?? null,
    song_id,
    day_number,
  };
}

function build(
  lives: RawLive[],
  setlists: RawSetlistRow[],
  tours: RawTour[] = [],
  originalOf: Record<string, string> = {},
) {
  return buildLiveUnits({ lives, tours, setlists, originalOf }, TODAY);
}

describe("addDays", () => {
  test("월 경계를 넘는다", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("buildLiveUnits", () => {
  test("페스티벌은 live_date 하루 단위 하나", () => {
    const units = build(
      [
        live({
          id: "f1",
          type: "FESTIVAL",
          start_date: "2026-07-24",
          end_date: "2026-07-26",
          live_date: "2026-07-25T00:00:00+00:00",
        }),
      ],
      [row("s1", { live_id: "f1" })],
    );
    expect(units.map((u) => [u.id, u.date, u.dayNumber])).toEqual([
      ["f1:2026-07-25", "2026-07-25", null],
    ]);
  });

  test("하루 공연은 dayNumber 없이 단위 하나", () => {
    const units = build(
      [live({ id: "c0", start_date: "2024-02-27" })],
      [row("s1", { live_id: "c0" })],
    );
    expect(units.map((u) => [u.id, u.dayNumber])).toEqual([
      ["c0:2024-02-27", null],
    ]);
  });

  test("day_number 없는 이틀 콘서트는 같은 곡으로 이틀(최신 먼저)", () => {
    const units = build(
      [live({ id: "c1", start_date: "2026-02-28", end_date: "2026-03-01" })],
      [row("s1", { live_id: "c1" }), row("s2", { live_id: "c1" })],
    );
    expect(units.map((u) => [u.date, u.dayNumber, u.songIds])).toEqual([
      ["2026-03-01", 2, ["s1", "s2"]],
      ["2026-02-28", 1, ["s1", "s2"]],
    ]);
  });

  test("day_number 있는 이틀 공연은 공통 곡 + 그날 곡", () => {
    const units = build(
      [live({ id: "c2", start_date: "2024-06-15", end_date: "2024-06-16" })],
      [
        row("s1", { live_id: "c2" }),
        row("s2", { live_id: "c2" }, 1),
        row("s3", { live_id: "c2" }, 2),
      ],
    );
    const byDay = Object.fromEntries(
      units.map((u) => [u.dayNumber, [...u.songIds].sort()]),
    );
    expect(byDay).toEqual({ 1: ["s1", "s2"], 2: ["s1", "s3"] });
  });

  test("투어 공연일은 투어 공통 곡을 합치고 투어 제목·링크를 쓴다", () => {
    const tours: RawTour[] = [
      {
        id: "t1",
        slug: "intense-2",
        title: "INTENSE II",
        title_ko: "인텐스 2",
        poster_image_url: null,
      },
    ];
    const [u] = build(
      [live({ id: "L", slug: null, tour_id: "t1", start_date: "2026-04-17" })],
      [row("s1", { tour_id: "t1" }), row("s9", { live_id: "L" })],
      tours,
    );
    expect([...u.songIds].sort()).toEqual(["s1", "s9"]);
    expect(u.href).toBe("/zutopia/lives/intense-2");
    expect(u.title).toBe("INTENSE II");
    expect(u.titleKo).toBe("인텐스 2");
    expect(u.tourId).toBe("t1");
  });

  test("tour_id 없이 slug가 투어 slug인 공연도 투어 소속", () => {
    const tours: RawTour[] = [
      {
        id: "t1",
        slug: "intense",
        title: "INTENSE",
        title_ko: "인텐스",
        poster_image_url: null,
      },
    ];
    const [u] = build(
      [live({ id: "L2", slug: "intense", start_date: "2024-03-20" })],
      [row("s1", { tour_id: "t1" }), row("s2", { live_id: "L2" })],
      tours,
    );
    expect(u.tourId).toBe("t1");
    expect([...u.songIds].sort()).toEqual(["s1", "s2"]);
  });

  test("투어 아닌 공연은 자기 slug로 링크, slug가 없으면 링크 없음", () => {
    const units = build(
      [
        live({ id: "a", slug: "fuji", start_date: "2026-01-01" }),
        live({ id: "b", slug: null, start_date: "2025-01-01" }),
      ],
      [],
    );
    expect(units.map((u) => u.href)).toEqual(["/zutopia/lives/fuji", null]);
  });

  test("같은 날 같은 곡 두 행은 한 번", () => {
    const [u] = build(
      [live({ id: "d" })],
      [row("s1", { live_id: "d" }), row("s1", { live_id: "d" })],
    );
    expect(u.songIds).toEqual(["s1"]);
  });

  test("어레인지 곡은 원곡 id로 센다", () => {
    const [u] = build(
      [live({ id: "e" })],
      [row("a1", { live_id: "e" }), row("s1", { live_id: "e" })],
      [],
      { a1: "s1" },
    );
    expect(u.songIds).toEqual(["s1"]);
  });

  test("오늘 이후 공연은 빠진다", () => {
    const units = build(
      [
        live({ id: "future", start_date: "2026-12-01" }),
        live({ id: "today", start_date: TODAY }),
      ],
      [],
    );
    expect(units.map((u) => u.liveId)).toEqual(["today"]);
  });

  test("이미지: 공연일 아이콘 → 공연 포스터 → 투어 포스터, 묶음 이미지는 투어 포스터 우선", () => {
    const tours: RawTour[] = [
      {
        id: "t1",
        slug: "zomcra",
        title: "T",
        title_ko: "T",
        poster_image_url: "tour.webp",
      },
    ];
    const units = build(
      [
        live({
          id: "a",
          tour_id: "t1",
          start_date: "2026-03-14",
          icon_image_url: "icon.webp",
          poster_image_url: "poster.webp",
        }),
        live({
          id: "b",
          tour_id: "t1",
          start_date: "2026-03-28",
          poster_image_url: "poster-b.webp",
        }),
        live({ id: "c", tour_id: "t1", start_date: "2026-04-17" }),
        live({
          id: "f",
          type: "FESTIVAL",
          start_date: "2026-07-25",
          icon_image_url: "fes-icon.webp",
        }),
      ],
      [],
      tours,
    );
    const byLive = Object.fromEntries(
      units.map((u) => [u.liveId, [u.imageUrl, u.groupImageUrl]]),
    );
    expect(byLive).toEqual({
      a: ["icon.webp", "tour.webp"],
      b: ["poster-b.webp", "tour.webp"],
      c: ["tour.webp", "tour.webp"],
      f: ["fes-icon.webp", "fes-icon.webp"],
    });
  });

  test("region에서 한글 도시명을 뽑는다", () => {
    const [u] = build([live({ id: "r", region: "大阪 (오사카)" })], []);
    expect(u.city).toBe("오사카");
  });
});

describe("하루 공연 보정", () => {
  test("live_date가 있으면 종류와 상관없이 그날 하루", () => {
    const units = build(
      [
        live({
          id: "ev",
          type: "EVENT",
          start_date: "2025-08-01",
          end_date: "2025-08-03",
          live_date: "2025-08-02T00:00:00+09:00",
        }),
      ],
      [row("s1", { live_id: "ev" })],
    );
    expect(units.map((u) => [u.id, u.dayNumber])).toEqual([
      ["ev:2025-08-02", null],
    ]);
  });

  test("하루 공연이면 DAY 번호가 붙은 자기 세트리스트 행도 센다", () => {
    const units = build(
      [live({ id: "one", start_date: "2025-05-01" })],
      [row("s1", { live_id: "one" }, 1), row("s2", { live_id: "one" })],
    );
    expect(units[0].songIds).toEqual(["s1", "s2"]);
  });
});

describe("buildUpcomingUnits", () => {
  test("오늘 뒤의 공연일만, 날짜 오름차순(가까운 것부터)", () => {
    const lives = [
      live({ id: "past", start_date: "2026-10-01" }),
      live({ id: "far", start_date: "2027-03-01" }),
      live({ id: "near", start_date: "2026-12-24", end_date: "2026-12-25" }),
      live({ id: "today", start_date: TODAY }),
    ];
    const input = { lives, tours: [], setlists: [], originalOf: {} };
    expect(buildUpcomingUnits(input, TODAY).map((u) => u.id)).toEqual([
      "near:2026-12-24",
      "near:2026-12-25",
      "far:2027-03-01",
    ]);
    // 지난 공연(오늘 포함)은 buildLiveUnits 쪽에만
    expect(buildLiveUnits(input, TODAY).map((u) => u.id)).toEqual([
      "today:2026-11-05",
      "past:2026-10-01",
    ]);
  });
});

describe("buildSongLiveStats", () => {
  test("횟수와 가장 최근·가장 처음 단위", () => {
    const units = build(
      [
        live({ id: "A", start_date: "2024-06-15" }),
        live({ id: "B", start_date: "2026-03-01" }),
      ],
      [
        row("s1", { live_id: "A" }),
        row("s1", { live_id: "B" }),
        row("s2", { live_id: "B" }),
      ],
    );
    expect(buildSongLiveStats(units)).toEqual({
      s1: {
        count: 2,
        lastUnitId: "B:2026-03-01",
        firstUnitId: "A:2024-06-15",
      },
      s2: {
        count: 1,
        lastUnitId: "B:2026-03-01",
        firstUnitId: "B:2026-03-01",
      },
    });
  });
});

describe("오프닝·앵콜 곡(통계용)", () => {
  test("앵콜이 아닌 곡 중 순서가 가장 앞선 곡이 첫 곡, 앵콜 곡은 원곡 id로", () => {
    const rows: RawSetlistRow[] = [
      { ...row("b", { live_id: "L" }), track_number: 2, is_encore: false },
      { ...row("a", { live_id: "L" }), track_number: 1, is_encore: false },
      { ...row("arr", { live_id: "L" }), track_number: 9, is_encore: true },
    ];
    const [unit] = build([live({ id: "L", live_venue: "Zepp" })], rows, [], {
      arr: "orig",
    });
    expect(unit.openingSongId).toBe("a");
    expect(unit.encoreSongIds).toEqual(["orig"]);
    expect(unit.venue).toBe("Zepp");
  });

  test("본편·앵콜 곡 순서(처음 나온 자리만), 버전, 커버곡", () => {
    const rows: RawSetlistRow[] = [
      { ...row("c", { tour_id: "T" }), track_number: 3, is_encore: false },
      { ...row("a", { live_id: "L" }), track_number: 1, is_encore: false },
      {
        ...row("b", { live_id: "L" }),
        track_number: 2,
        is_encore: false,
        note: { variation: "acoustic" },
      },
      { ...row("a", { live_id: "L" }), track_number: 4, is_encore: false },
      { ...row("e", { live_id: "L" }), track_number: 6, is_encore: true },
      { ...row("d", { live_id: "L" }), track_number: 5, is_encore: true },
    ];
    const [unit] = buildLiveUnits(
      {
        lives: [live({ id: "L", tour_id: "T" })],
        tours: [
          {
            id: "T",
            slug: "t",
            title: "T",
            title_ko: "T",
            poster_image_url: null,
          },
        ],
        setlists: rows,
        originalOf: {},
        covers: [
          {
            live_id: "L",
            tour_id: null,
            day_number: null,
            title: "X",
            titleKo: "엑스",
            artist: "Y",
          },
          {
            live_id: null,
            tour_id: "T",
            day_number: null,
            title: "X",
            titleKo: "엑스",
            artist: "Y",
          },
          {
            live_id: "L",
            tour_id: null,
            day_number: 2,
            title: "Z",
            titleKo: null,
            artist: null,
          },
        ],
      },
      TODAY,
    );
    expect(unit.mainOrder).toEqual(["a", "b", "c"]);
    expect(unit.encoreOrder).toEqual(["d", "e"]);
    expect(unit.variations).toEqual([{ songId: "b", name: "acoustic" }]);
    // 투어 공통·공연일 양쪽의 같은 커버곡은 한 번, 다른 날(day 2) 커버곡은 하루 공연이라 함께.
    expect(unit.covers).toEqual([
      { title: "X", titleKo: "엑스", artist: "Y" },
      { title: "Z", titleKo: null, artist: null },
    ]);
  });

  test("순서 정보가 없는 원시 데이터면 필드를 만들지 않는다", () => {
    const [unit] = build([live({ id: "L" })], [row("a", { live_id: "L" })]);
    expect(unit.openingSongId).toBeUndefined();
    expect(unit.encoreSongIds).toBeUndefined();
  });
});

describe("하루 여러 회차(metadata.shows)", () => {
  const twoShows = live({
    id: "L",
    start_date: "2021-05-15",
    end_date: "2021-05-16",
    metadata: { shows: ["昼の部", "夜の部"] },
  });
  const rows: RawSetlistRow[] = [
    { ...row("all", { live_id: "L" }, 1), show_number: null },
    { ...row("day", { live_id: "L" }, 1), show_number: 1 },
    { ...row("night", { live_id: "L" }, 1), show_number: 2 },
  ];

  test("날짜 × 회차로 나누고, 첫 회차 키는 예전과 같다", () => {
    const units = build([twoShows], rows);
    expect(
      units.map((unit) => [
        unit.id,
        unit.dayNumber,
        unit.showNumber,
        unit.showLabel,
      ]),
    ).toEqual([
      ["L:2021-05-16", 2, 1, "昼の部"],
      ["L:2021-05-16:2", 2, 2, "夜の部"],
      ["L:2021-05-15", 1, 1, "昼の部"],
      ["L:2021-05-15:2", 1, 2, "夜の部"],
    ]);
  });

  test("회차가 비어 있는 행은 그날 모든 회차, 회차가 있으면 그 회차만", () => {
    const units = build([twoShows], rows);
    const day1 = units.filter((unit) => unit.dayNumber === 1);
    expect(day1.map((unit) => unit.songIds)).toEqual([
      ["all", "day"],
      ["all", "night"],
    ]);
  });

  test("회차가 1개뿐이면 지금처럼 하루 1회", () => {
    const units = build(
      [live({ id: "S", metadata: { shows: ["only"] } })],
      [row("a", { live_id: "S" })],
    );
    expect(units.map((unit) => [unit.id, unit.showNumber])).toEqual([
      ["S:2024-06-15", undefined],
    ]);
  });
});

describe("온라인 공연", () => {
  test("region·live_venue가 online이면 online 표시, inPersonUnits에서 빠진다", () => {
    const units = build(
      [
        live({ id: "ON", region: "online", start_date: "2020-08-06" }),
        live({ id: "ON2", live_venue: "Online", start_date: "2020-11-07" }),
        live({ id: "OFF", start_date: "2021-05-15" }),
      ],
      [],
    );
    expect(units.map((unit) => [unit.liveId, unit.online])).toEqual([
      ["OFF", undefined],
      ["ON2", true],
      ["ON", true],
    ]);
    expect(inPersonUnits(units).map((unit) => unit.liveId)).toEqual(["OFF"]);
  });
});

describe("1차 검토 반영", () => {
  const tours: RawTour[] = [
    { id: "T", slug: "t", title: "T", title_ko: "T", poster_image_url: null },
  ];

  test("투어 공통 곡만 있고 그날 행이 없으면 commonOnly", () => {
    const units = buildLiveUnits(
      {
        lives: [
          live({ id: "A", tour_id: "T", start_date: "2024-01-01" }),
          live({ id: "B", tour_id: "T", start_date: "2024-01-02" }),
        ],
        tours,
        setlists: [
          { ...row("c", { tour_id: "T" }), track_number: 1 },
          { ...row("s", { live_id: "A" }), track_number: 2 },
          { ...row("d", { tour_id: "T" }), track_number: 3 },
        ],
        originalOf: {},
      },
      TODAY,
    );
    const byId = new Map(units.map((unit) => [unit.liveId, unit]));
    expect(byId.get("A")!.commonOnly).toBeUndefined();
    expect(byId.get("B")!.commonOnly).toBe(true);
    expect(byId.get("B")!.songIds).toEqual(["c", "d"]);
  });

  test("투어 공통 세트리스트 번호에 빈 번호가 없으면 그날 행이 없어도 아는 날", () => {
    const units = buildLiveUnits(
      {
        lives: [
          live({ id: "A", tour_id: "T", start_date: "2024-01-01" }),
          live({ id: "B", tour_id: "T", start_date: "2024-01-02" }),
        ],
        tours,
        setlists: [
          { ...row("c", { tour_id: "T" }), track_number: 1 },
          { ...row("d", { tour_id: "T" }), track_number: 2 },
          {
            ...row("e", { tour_id: "T" }),
            track_number: 3,
            is_encore: true,
          },
          // A는 2번 곡을 빼 빈 번호가 생긴다 — 그 자리를 모른다.
          { ...row("d", { live_id: "A" }), track_number: 2, omitted: true },
        ],
        originalOf: {},
      },
      TODAY,
    );
    const byId = new Map(units.map((unit) => [unit.liveId, unit]));
    expect(byId.get("A")!.commonOnly).toBe(true);
    expect(byId.get("B")!.commonOnly).toBeUndefined();
    expect(byId.get("B")!.songIds).toEqual(["c", "d", "e"]);
  });

  test("같은 곡이 투어 공통·공연일 양쪽에 있으면 공연일 번호, 커버곡도 자리를 차지", () => {
    const [unit] = buildLiveUnits(
      {
        lives: [live({ id: "A", tour_id: "T" })],
        tours,
        setlists: [
          { ...row("x", { tour_id: "T" }), track_number: 14, is_encore: false },
          { ...row("x", { live_id: "A" }), track_number: 15, is_encore: false },
          { ...row("z", { live_id: "A" }), track_number: 14, is_encore: false },
          { ...row("a", { live_id: "A" }), track_number: 12, is_encore: false },
        ],
        originalOf: {},
        covers: [
          {
            live_id: "A",
            tour_id: null,
            day_number: null,
            title: "C",
            titleKo: null,
            artist: null,
            track_number: 13,
            is_encore: false,
          },
        ],
      },
      TODAY,
    );
    expect(unit.mainOrder).toEqual(["a", "cover:C", "z", "x"]);
  });
});

describe("2차 검토 반영", () => {
  test("여러 날 공연의 live_date면 그날 일차의 행만 센다", () => {
    const [unit] = build(
      [
        live({
          id: "L",
          start_date: "2023-05-24",
          end_date: "2023-05-25",
          live_date: "2023-05-25",
        }),
      ],
      [
        row("all", { live_id: "L" }),
        row("d1", { live_id: "L" }, 1),
        row("d2", { live_id: "L" }, 2),
      ],
    );
    expect(unit.date).toBe("2023-05-25");
    expect(unit.dayNumber).toBeNull();
    expect(unit.songIds).toEqual(["all", "d2"]);
  });
});

describe("투어 세트리스트 판", () => {
  const tours: RawTour[] = [
    { id: "T", slug: "t", title: "T", title_ko: "T", poster_image_url: null },
  ];
  const versions = [
    {
      id: "v1",
      tour_id: "T",
      starts_on: "2025-03-29",
      label: null,
      fixed: false,
    },
    {
      id: "v2",
      tour_id: "T",
      starts_on: "2025-04-28",
      label: null,
      fixed: true,
    },
  ];
  const common: RawSetlistRow[] = [
    { ...row("a", { tour_id: "T" }), track_number: 1, version_id: "v1" },
    // v1은 2번이 선택곡 자리(빈 번호) — 그날 행이 없으면 모르는 날.
    { ...row("old", { tour_id: "T" }), track_number: 3, version_id: "v1" },
    { ...row("a", { tour_id: "T" }), track_number: 1, version_id: "v2" },
    { ...row("new", { tour_id: "T" }), track_number: 2, version_id: "v2" },
  ];
  const units = (lives: RawLive[], own: RawSetlistRow[] = []) =>
    buildLiveUnits(
      { lives, tours, setlists: [...common, ...own], originalOf: {}, versions },
      TODAY,
    );

  test("공연 날짜로 판을 고르고 그 판의 공통 곡만", () => {
    const [before, after] = units([
      live({ id: "A", tour_id: "T", start_date: "2025-04-20" }),
      live({ id: "B", tour_id: "T", start_date: "2025-05-01" }),
    ]).sort((x, y) => x.date.localeCompare(y.date));
    expect(before.songIds).toEqual(["a", "old"]);
    expect(after.songIds).toEqual(["a", "new"]);
  });

  test("이틀 공연이 판 경계에 걸치면 날마다 그날의 판(genso-dodan 4/20·4/21)", () => {
    const [day1, day2] = units([
      live({
        id: "A",
        tour_id: "T",
        start_date: "2025-04-27",
        end_date: "2025-04-28",
      }),
    ]).sort((x, y) => x.date.localeCompare(y.date));
    expect([day1.dayNumber, day1.songIds]).toEqual([1, ["a", "old"]]);
    expect([day2.dayNumber, day2.songIds]).toEqual([2, ["a", "new"]]);
    expect(day1.commonOnly).toBe(true);
    expect(day2.commonOnly).toBeUndefined();
  });

  test("선택곡이 공통 곡과 번호가 겹치면 그날 곡이 그 번호, 공통 곡은 뒤로", () => {
    // v1 공통: a 1, old 3 — 그날 3번에 선택곡 x만 넣으면 old는 4번
    const [unit] = units(
      [live({ id: "A", tour_id: "T", start_date: "2025-04-20" })],
      [{ ...row("x", { live_id: "A" }), track_number: 3 }],
    );
    expect(unit.mainOrder).toEqual(["a", "x", "old"]);
  });

  test("직접 지정한 판이 날짜보다 먼저", () => {
    const [unit] = units([
      live({
        id: "B",
        tour_id: "T",
        start_date: "2025-05-01",
        setlist_version_id: "v1",
      }),
    ]);
    expect(unit.songIds).toEqual(["a", "old"]);
  });

  test("그날만 빠진 곡(omitted)은 판에서 빼고, 곡으로 세지 않는다", () => {
    const [unit] = units(
      [live({ id: "A", tour_id: "T", start_date: "2025-04-20" })],
      [{ ...row("old", { live_id: "A" }), track_number: 3, omitted: true }],
    );
    expect(unit.songIds).toEqual(["a"]);
  });

  test("고정 세트리스트 판(fixed)은 그날 행이 없어도 아는 날, 아니면 공통 곡만 있는 날", () => {
    const sorted = units([
      live({ id: "A", tour_id: "T", start_date: "2025-04-20" }),
      live({ id: "B", tour_id: "T", start_date: "2025-05-01" }),
    ]).sort((x, y) => x.date.localeCompare(y.date));
    expect(sorted[0].commonOnly).toBe(true);
    expect(sorted[1].commonOnly).toBeUndefined();
  });
});

describe("hasTrackGap", () => {
  test("1부터 빈 번호 없이 이어지면 false", () => {
    expect(hasTrackGap([1, 2, 3])).toBe(false);
    expect(hasTrackGap([2, 1, 2, 3])).toBe(false);
  });

  test("빈 번호·1번 없음·번호 없는 행·빈 목록은 true", () => {
    expect(hasTrackGap([1, 3])).toBe(true);
    expect(hasTrackGap([2, 3])).toBe(true);
    expect(hasTrackGap([1, undefined])).toBe(true);
    expect(hasTrackGap([])).toBe(true);
  });
});

describe("영수증용 영어 제목·지역 원문", () => {
  test("titleEn은 투어면 투어 영어 제목, 아니면 공연 영어 제목", () => {
    const tours: RawTour[] = [
      {
        id: "t1",
        slug: "t1",
        title: "T",
        title_ko: "T",
        title_en: "Tour EN",
        poster_image_url: null,
      },
    ];
    const units = build(
      [
        live({ id: "A", tour_id: "t1", start_date: "2026-04-17" }),
        live({ id: "B", title_en: "Live EN", start_date: "2026-05-01" }),
      ],
      [row("s1", { tour_id: "t1" }), row("s1", { live_id: "B" })],
      tours,
    );
    const byLive = Object.fromEntries(units.map((u) => [u.liveId, u]));
    expect(byLive.A.titleEn).toBe("Tour EN");
    expect(byLive.B.titleEn).toBe("Live EN");
  });

  test("regionOriginal은 괄호 앞 원문, 괄호 없는 값이면 null", () => {
    const units = build(
      [
        live({ id: "A", region: "大阪 (오사카)", start_date: "2026-04-17" }),
        live({ id: "B", region: "서울", start_date: "2026-05-01" }),
      ],
      [row("s1", { live_id: "A" }), row("s1", { live_id: "B" })],
    );
    const byLive = Object.fromEntries(units.map((u) => [u.liveId, u]));
    expect(byLive.A.regionOriginal).toBe("大阪");
    expect(byLive.A.city).toBe("오사카");
    expect(byLive.B.regionOriginal).toBeNull();
    expect(byLive.B.city).toBe("서울");
  });
});
