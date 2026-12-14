import { describe, expect, it } from "vitest";

import { isCoverNote, parseSetlistNote } from "./setlist-note";

describe("isCoverNote", () => {
  it("note.type이 cover면 커버곡이다 — 곡이 연결된 행(유심론 등)도", () => {
    expect(isCoverNote({ type: "cover", original_artist: "RADWIMPS" })).toBe(
      true,
    );
    expect(
      isCoverNote({
        type: "cover",
        title: "黒猫のタンゴ",
        original_artist: "Osamu Minagawa",
      }),
    ).toBe(true);
  });

  it("메들리·편곡 메모·빈 값은 커버곡이 아니다", () => {
    expect(isCoverNote({ type: "medley", song_ids: [] })).toBe(false);
    expect(isCoverNote({ variation: "short" })).toBe(false);
    expect(isCoverNote(null)).toBe(false);
    expect(isCoverNote(["cover"])).toBe(false);
  });
});

describe("parseSetlistNote", () => {
  it("원곡 가수를 읽는다", () => {
    expect(
      parseSetlistNote(
        { type: "cover", original_artist: " RADWIMPS " },
        "original_artist",
      ),
    ).toBe("RADWIMPS");
  });
});
