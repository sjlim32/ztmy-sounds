import { describe, expect, test } from "vitest";
import { collabText, personName } from "./people-names";

describe("people-names", () => {
  test("person-name-original", () => {
    expect(personName("100번 구토", "ja")).toBe("100回嘔吐");
    expect(personName("100번 구토", "en")).toBe("100回嘔吐");
    expect(personName("100번 구토", "ko")).toBe("100번 구토");
    expect(personName("Waboku", "en")).toBe("Waboku");
    expect(personName("없는 이름", "ja")).toBe("없는 이름");
  });

  test("collab-text", () => {
    expect(collabText("영화 - 『Character』 타이업", "ja")).toBe(
      "映画『キャラクター』タイアップ",
    );
    expect(collabText("영화 - 『Character』 타이업", "ko")).toBe(
      "영화 - 『Character』 타이업",
    );
    expect(collabText("Dear Jubilee -RADWIMPS TRIBUTE-", "en")).toBe(
      "Dear Jubilee -RADWIMPS TRIBUTE-",
    );
  });
});
