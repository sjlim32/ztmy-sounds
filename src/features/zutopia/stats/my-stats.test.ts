import { describe, expect, test } from "vitest";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { wilsonUpperBound } from "./has-setlist";
import { buildMyStatsData, summarizeMine } from "./my-stats";
import type { StatSong } from "./types";

function unit(id: string, date: string, songIds: string[]): LiveUnit {
  return {
    id,
    liveId: id,
    date,
    type: "CONCERT",
    title: id,
    titleKo: null,
    city: "도쿄",
    tourId: null,
    dayNumber: null,
    href: null,
    songIds,
    imageUrl: null,
    groupImageUrl: null,
  };
}

function song(id: string, releaseDate = "2020-01-01"): StatSong {
  return { id, slug: id, title: id, titleKo: id, releaseDate, cover: null };
}

const data = buildMyStatsData({
  units: [
    unit("u1", "2024-01-01", ["hit", "rare"]),
    unit("u2", "2024-02-01", ["hit", "often"]),
    unit("u3", "2024-03-01", ["hit", "often"]),
    unit("u4", "2024-04-01", []), // 세트리스트 없음
  ],
  songs: [song("hit"), song("often"), song("rare"), song("never")],
});

describe("buildMyStatsData", () => {
  test("곡마다 전체 라이브 횟수와 발매 후 참가율", () => {
    expect(data.songs.map((item) => [item.id, item.played, item.rate])).toEqual(
      [
        ["hit", 3, 1],
        ["often", 2, 2 / 3],
        ["rare", 1, 1 / 3],
        ["never", 0, 0],
      ],
    );
  });
});

describe("summarizeMine", () => {
  test("다녀온 공연·들은 곡·희귀곡·못 들은 인기곡", () => {
    const summary = summarizeMine(data, new Set(["u1", "u4", "gone"]));
    expect(summary).toMatchObject({
      attended: 2,
      known: 1,
      heard: 2,
      total: 4,
    });
    expect(summary.rare.map((item) => item.id)).toEqual(["rare", "hit"]);
    // 한 번도 안 불린 곡(never)은 "못 들은 인기곡"에 넣지 않는다.
    expect(summary.missed.map((item) => item.id)).toEqual(["often"]);
  });

  test("체크가 없으면 0", () => {
    expect(summarizeMine(data, new Set()).attended).toBe(0);
  });
});

describe("세트리스트를 모르는 날", () => {
  test("체크한 공연에 세트리스트를 아는 날이 없으면 못 들은 곡을 말하지 않는다", () => {
    const summary = summarizeMine(data, new Set(["u4"]));
    expect(summary.known).toBe(0);
    expect(summary.missed).toEqual([]);
  });

  test("못 들은 인기곡은 표본이 적은 곡을 낮게 보정해 정렬", () => {
    // y: 발매 후 10회 중 9회(90%), x: 발매 후 2회 중 2회(100%) — 보정하면 y가 앞.
    const units = Array.from({ length: 10 }, (_, i) =>
      unit(`w${i}`, `2024-01-${String(i + 1).padStart(2, "0")}`, [
        ...(i < 9 ? ["y"] : []),
        ...(i >= 8 ? ["x"] : []),
      ]),
    );
    const small = buildMyStatsData({
      units: [...units, unit("w10", "2024-01-20", ["z"])],
      songs: [song("y"), song("x", "2024-01-09"), song("z")],
    });
    const summary = summarizeMine(small, new Set(["w10"]));
    expect(summary.missed.map((item) => item.id)).toEqual(["y", "x"]);
  });
});

describe("내가 들은 희귀곡", () => {
  test("보정 상한은 표본이 적을수록 높고, 공연일이 없으면 1", () => {
    expect(wilsonUpperBound(1, 20)).toBeLessThan(wilsonUpperBound(1, 2));
    expect(wilsonUpperBound(0, 0)).toBe(1);
  });

  test("전체 횟수가 아니라 발매 후 참가율이 낮은 순 — 매번 부르는 신곡은 희귀곡이 아니다", () => {
    // old: 발매 후 20회 중 2회(10%), 전체 2회보다 많은 3회로 만들기 위해 발매 전 1회 더
    // fresh: 최근 발매, 발매 후 2회 중 2회(100%) — 전체 횟수는 가장 적다.
    const units = Array.from({ length: 20 }, (_, i) =>
      unit(`r${i}`, `2024-02-${String(i + 1).padStart(2, "0")}`, [
        ...(i < 2 ? ["old"] : []),
        ...(i >= 18 ? ["fresh"] : []),
      ]),
    );
    const rareData = buildMyStatsData({
      units: [unit("r-pre", "2024-01-01", ["old"]), ...units],
      songs: [song("old", "2023-01-01"), song("fresh", "2024-02-19")],
    });
    const summary = summarizeMine(rareData, new Set(["r0", "r19"]));
    expect(summary.rare.map((item) => item.id)).toEqual(["old", "fresh"]);
  });

  test("참가율이 같으면 표본이 많은(확실히 드문) 곡이 먼저", () => {
    // a: 발매 후 20회 중 2회(10%), b: 발매 후 10회 중 1회(10%) — 전체 횟수는 b가 적지만
    // 표본이 적은 b는 보정 상한이 높아 뒤로.
    const units = Array.from({ length: 20 }, (_, i) =>
      unit(`s${i}`, `2024-03-${String(i + 1).padStart(2, "0")}`, [
        ...(i === 0 || i === 5 ? ["a"] : []),
        ...(i === 19 ? ["b"] : []),
      ]),
    );
    const rareData = buildMyStatsData({
      units,
      songs: [song("a", "2024-03-01"), song("b", "2024-03-11")],
    });
    expect(
      summarizeMine(rareData, new Set(["s0", "s19"])).rare.map((i) => i.id),
    ).toEqual(["a", "b"]);
  });
});
