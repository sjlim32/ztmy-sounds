import { describe, expect, test } from "vitest";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import {
  summarizeAttendance,
  type AttendanceSong,
} from "@/features/zutopia/attendance/summarize";
import {
  barcodeBars,
  buildReceipt,
  formatIssuedAt,
  receiptNo,
  splitHangul,
  type ReceiptLang,
} from "./receipt-data";

function unit(overrides: Partial<LiveUnit> & { liveId: string; date: string }) {
  const base: LiveUnit = {
    id: `${overrides.liveId}:${overrides.date}`,
    liveId: overrides.liveId,
    date: overrides.date,
    type: "CONCERT",
    title: `title-${overrides.liveId}`,
    titleKo: null,
    titleEn: null,
    city: "서울",
    regionOriginal: null,
    tourId: null,
    dayNumber: null,
    href: null,
    songIds: [],
    imageUrl: null,
    groupImageUrl: null,
  };
  return { ...base, ...overrides };
}

function song(id: string, extra: Partial<AttendanceSong> = {}): AttendanceSong {
  return {
    id,
    slug: id,
    title: `song-${id}`,
    titleKo: `곡-${id}`,
    titleEn: `Song ${id}`,
    releaseDate: "2020-01-01",
    coverSrc: null,
    ...extra,
  };
}

function receipt(
  units: LiveUnit[],
  checked: string[] = units.map((u) => u.id),
  songs: AttendanceSong[] = [],
  lang: ReceiptLang = "en",
  firstUnitIds: Record<string, string> = {},
) {
  const attended = new Set(checked);
  return buildReceipt({
    units,
    attended,
    summary: summarizeAttendance(units, attended, songs),
    firstUnitIds,
    lang,
  });
}

describe("buildReceipt", () => {
  test("groups-tour-and-live: 투어는 tourId로, 투어 밖 공연은 liveId로 묶고 처음 간 날 순", () => {
    const units = [
      unit({
        liveId: "L",
        date: "2026-07-18",
        title: "FES",
        city: "오사카",
        regionOriginal: "大阪",
      }),
      unit({
        liveId: "t-a",
        tourId: "T",
        date: "2026-02-28",
        title: "TOUR",
        city: "서울",
      }),
      unit({
        liveId: "t-b",
        tourId: "T",
        date: "2026-03-14",
        title: "TOUR",
        city: "요코하마",
        regionOriginal: "神奈川",
      }),
      unit({
        liveId: "t-b",
        tourId: "T",
        date: "2026-03-15",
        title: "TOUR",
        city: "요코하마",
        regionOriginal: "神奈川",
      }),
    ];
    const r = receipt(units);
    expect(r.items.map((i) => i.key)).toEqual(["T", "L"]);
    expect(r.items[0]).toMatchObject({
      firstDate: "26.02.28",
      lastDate: "26.03.15",
      title: "TOUR",
      count: 3,
      regions: ["SEOUL", "KANAGAWA"],
    });
    expect(r.items[1]).toMatchObject({
      firstDate: "26.07.18",
      lastDate: null,
      count: 1,
      regions: ["OSAKA"],
    });
  });

  test("counts-type-and-regions: CONCERT는 원맨, 나머지는 페스/이벤트, 지역은 원문 기준", () => {
    const units = [
      unit({
        liveId: "a",
        date: "2026-01-01",
        type: "CONCERT",
        city: "오사카",
        regionOriginal: "大阪",
      }),
      unit({
        liveId: "b",
        date: "2026-01-02",
        type: "CONCERT",
        city: "오사카",
        regionOriginal: "大阪",
      }),
      unit({
        liveId: "c",
        date: "2026-01-03",
        type: "FESTIVAL",
        city: "도쿄",
        regionOriginal: "東京",
      }),
      unit({ liveId: "d", date: "2026-01-04", type: "EVENT", city: "서울" }),
    ];
    const r = receipt(units);
    expect(r).toMatchObject({ lives: 4, oneMan: 2, fesEvent: 2, regions: 3 });
  });

  test("single-unit: 체크 하나, 곡 없음", () => {
    const r = receipt([unit({ liveId: "a", date: "2026-01-01" })]);
    expect(r.items).toHaveLength(1);
    expect(r.items[0].lastDate).toBeNull();
    expect(r).toMatchObject({
      days: 0,
      songsHeard: 0,
      firstPlayed: 0,
      mostHeard: [],
      firstLive: "2026.01.01",
      lastLive: "2026.01.01",
    });
  });

  test("two-shows-same-day: 같은 날 두 회차는 2회, 마지막 날은 생략", () => {
    const units = [
      unit({
        liveId: "a",
        date: "2026-01-01",
        id: "a:2026-01-01",
        showNumber: 1,
      }),
      unit({
        liveId: "a",
        date: "2026-01-01",
        id: "a:2026-01-01:2",
        showNumber: 2,
      }),
    ];
    const r = receipt(units);
    expect(r.lives).toBe(2);
    expect(r.items[0]).toMatchObject({ count: 2, lastDate: null });
  });

  test("title-fallback-trim: 비었거나 공백뿐인 번역 제목은 원제, 앞뒤 공백·줄바꿈은 지운다", () => {
    const noEn = [
      unit({ liveId: "a", date: "2026-01-01", title: "原題", titleEn: null }),
    ];
    expect(receipt(noEn, undefined, [], "en").items[0].title).toBe("原題");
    const blankEn = [
      unit({ liveId: "a", date: "2026-01-01", title: "原題", titleEn: "  " }),
    ];
    expect(receipt(blankEn, undefined, [], "en").items[0].title).toBe("原題");
    const koNewline = [
      unit({
        liveId: "a",
        date: "2026-01-01",
        title: "原題",
        titleKo: "제목\n",
      }),
    ];
    expect(receipt(koNewline, undefined, [], "ko").items[0].title).toBe("제목");
    expect(receipt(koNewline, undefined, [], "ja").items[0].title).toBe("原題");
  });

  test("region-unknown: 표에 없는 원문은 그대로, 괄호 없는 한글 값은 표로", () => {
    const sapporo = [
      unit({
        liveId: "a",
        date: "2026-01-01",
        city: "삿포로",
        regionOriginal: "札幌",
      }),
    ];
    expect(receipt(sapporo, undefined, [], "en").items[0].regions).toEqual([
      "札幌",
    ]);
    expect(receipt(sapporo, undefined, [], "ja").items[0].regions).toEqual([
      "札幌",
    ]);
    expect(receipt(sapporo, undefined, [], "ko").items[0].regions).toEqual([
      "삿포로",
    ]);
    const seoul = [
      unit({
        liveId: "a",
        date: "2026-01-01",
        city: "서울",
        regionOriginal: null,
      }),
    ];
    expect(receipt(seoul, undefined, [], "en").items[0].regions).toEqual([
      "SEOUL",
    ]);
    expect(receipt(seoul, undefined, [], "ja").items[0].regions).toEqual([
      "ソウル",
    ]);
    expect(receipt(seoul, undefined, [], "ko").items[0].regions).toEqual([
      "서울",
    ]);
  });

  test("online: 온라인 라이브는 지역을 그 언어의 '온라인'으로, 지역 수엔 넣지 않는다", () => {
    const units = [
      unit({ liveId: "a", date: "2026-01-01", city: "서울" }),
      unit({
        liveId: "b",
        date: "2026-01-02",
        type: "EVENT",
        city: "온라인 라이브",
        regionOriginal: null,
        online: true,
      }),
    ];
    const regionsOf = (lang: ReceiptLang) =>
      receipt(units, undefined, [], lang).items.map((item) => item.regions);
    expect(regionsOf("en")).toEqual([["SEOUL"], ["ONLINE"]]);
    expect(regionsOf("ja")).toEqual([["ソウル"], ["オンライン"]]);
    expect(regionsOf("ko")).toEqual([["서울"], ["온라인"]]);
    expect(receipt(units)).toMatchObject({ lives: 2, fesEvent: 1, regions: 1 });
  });

  test("songs-heard-and-first-played: 누적 횟수와 첫 공개 공연일을 체크한 곡 수", () => {
    const units = [
      unit({ liveId: "a", date: "2026-01-01", songIds: ["s1", "s2"] }),
      unit({ liveId: "b", date: "2026-01-02", songIds: ["s1"] }),
      unit({ liveId: "c", date: "2026-01-03", songIds: ["s1"] }),
      unit({ liveId: "z", date: "2025-01-01", songIds: ["s2"] }),
    ];
    const checked = ["a:2026-01-01", "b:2026-01-02", "c:2026-01-03"];
    const r = receipt(units, checked, [song("s1"), song("s2")], "en", {
      s1: "a:2026-01-01",
      s2: "z:2025-01-01",
    });
    expect(r.songsHeard).toBe(4);
    expect(r.firstPlayed).toBe(1);
    expect(r.mostHeard).toEqual([
      { title: "Song s1", count: 3 },
      { title: "Song s2", count: 1 },
    ]);
    expect(r.days).toBe(2);
  });

  test("paid-excludes-collab: 협업곡은 PAID에서 빼고, BALANCE DUE는 못 들은 곡 수", () => {
    const units = [
      unit({ liveId: "a", date: "2026-01-01", songIds: ["s1", "c1"] }),
    ];
    const songs = [
      song("s1"),
      song("c1", { collab: true }),
      song("s2"),
      song("s3"),
    ];
    const r = receipt(units, undefined, songs);
    expect(r.paid).toBe(1);
    expect(r.balanceDue).toBe(2);
  });
});

describe("receiptNo", () => {
  test("receipt-no-stable: 같은 코드면 같은 6자리", () => {
    expect(receiptNo("ZT1abc")).toBe(receiptNo("ZT1abc"));
    expect(receiptNo("ZT1abc")).toMatch(/^\d{6}$/);
    expect(receiptNo("ZT1abc")).not.toBe(receiptNo("ZT1abd"));
  });
});

describe("barcodeBars", () => {
  test("barcode-stable: 48개, 폭 1~3, 같은 seed면 같다", () => {
    const bars = barcodeBars("041728");
    expect(bars).toHaveLength(48);
    expect(bars.every((w) => w >= 1 && w <= 3)).toBe(true);
    expect(barcodeBars("041728")).toEqual(bars);
  });
});

describe("formatIssuedAt", () => {
  test("format-issued-at: 로컬 시각 YYYY.MM.DD HH:mm", () => {
    expect(formatIssuedAt(new Date(2026, 11, 11, 21, 4))).toBe(
      "2026.12.11 21:04",
    );
  });
});

describe("splitHangul", () => {
  test("한글이 이어진 부분과 나머지를 나눈다(한글 글꼴만 기준선을 맞추려고)", () => {
    expect(splitHangul("결제 成仏")).toEqual([
      { text: "결제", hangul: true },
      { text: " 成仏", hangul: false },
    ]);
    expect(splitHangul("ZUTOMAYO 「좌・좀비」 ×3")).toEqual([
      { text: "ZUTOMAYO 「", hangul: false },
      { text: "좌", hangul: true },
      { text: "・", hangul: false },
      { text: "좀비", hangul: true },
      { text: "」 ×3", hangul: false },
    ]);
    expect(splitHangul("PAID")).toEqual([{ text: "PAID", hangul: false }]);
    expect(splitHangul("")).toEqual([]);
  });
});
