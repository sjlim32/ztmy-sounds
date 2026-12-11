import { describe, expect, test } from "vitest";
import {
  parseScreenHash,
  resolveScreen,
  screenHash,
  screenTrail,
  type Screen,
} from "./screen";

const ready = (attendedCount: number, heardCount: number) => ({
  ready: true,
  attendedCount,
  heardCount,
});

describe("parseScreenHash", () => {
  test("parse-screens: 화면 해시를 읽는다", () => {
    const screens: Screen[] = [
      "view",
      "manage",
      "make",
      "make-square",
      "make-receipt",
    ];
    for (const screen of screens)
      expect(parseScreenHash(`#${screen}`)).toEqual({ screen, code: null });
  });

  test("parse-share-code: 공유 코드는 관리 화면으로", () => {
    expect(parseScreenHash("#code=ZT1abc")).toEqual({
      screen: "manage",
      code: "ZT1abc",
    });
    expect(parseScreenHash("#manage&code=ZT1abc")).toEqual({
      screen: "manage",
      code: "ZT1abc",
    });
  });

  test("parse-unknown: 모르는 해시는 첫 화면", () => {
    for (const hash of ["", "#", "#foo", "#2023-04-21"])
      expect(parseScreenHash(hash)).toEqual({ screen: "home", code: null });
  });
});

describe("screenHash", () => {
  test("screen-hash: 첫 화면은 빈 해시, 코드는 관리 화면에만", () => {
    expect(screenHash("home")).toBe("");
    expect(screenHash("view")).toBe("#view");
    expect(screenHash("manage", "ZT1abc")).toBe("#manage&code=ZT1abc");
    expect(screenHash("view", "ZT1abc")).toBe("#view");
  });
});

describe("resolveScreen", () => {
  test("resolve-waits-until-ready: 저장값을 읽기 전엔 고치지 않는다", () => {
    expect(
      resolveScreen("view", { ready: false, attendedCount: 0, heardCount: 0 }),
    ).toBe("view");
  });

  test("resolve-no-records: 기록이 없으면 보기·이미지 화면은 첫 화면으로", () => {
    for (const screen of [
      "view",
      "make",
      "make-square",
      "make-receipt",
    ] as Screen[])
      expect(resolveScreen(screen, ready(0, 0))).toBe("home");
    expect(resolveScreen("manage", ready(0, 0))).toBe("manage");
  });

  test("resolve-square-needs-songs: 들은 곡이 없으면 정사각형은 형식 선택으로", () => {
    expect(resolveScreen("make-square", ready(2, 0))).toBe("make");
    expect(resolveScreen("make-receipt", ready(2, 0))).toBe("make-receipt");
    expect(resolveScreen("make-square", ready(2, 3))).toBe("make-square");
  });
});

describe("screenTrail", () => {
  test("trail-home-empty", () => {
    expect(screenTrail("home")).toEqual([]);
  });
  test("trail-names-each-step", () => {
    const names = (screen: Screen) =>
      screenTrail(screen).map((step) => step.screen);
    expect(names("manage")).toEqual(["home", "manage"]);
    expect(names("view")).toEqual(["home", "view"]);
    expect(names("make")).toEqual(["home", "view", "make"]);
    expect(names("make-square")).toEqual([
      "home",
      "view",
      "make",
      "make-square",
    ]);
    expect(screenTrail("make-receipt").map((step) => step.labelKey)).toEqual([
      "home",
      "view",
      "make",
      "makeReceipt",
    ]);
  });
});
