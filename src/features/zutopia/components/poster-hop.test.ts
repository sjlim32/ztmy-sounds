import { describe, expect, test } from "vitest";
import { isPosterHop } from "./poster-hop";

describe("isPosterHop", () => {
  test("poster-hop-list-detail", () => {
    expect(isPosterHop("/zutopia/lives", "/zutopia/lives/zomcra")).toBe(true);
    expect(isPosterHop("/zutopia/lives/zomcra", "/zutopia/lives")).toBe(true);
    expect(isPosterHop("/zutopia/lives/a", "/zutopia/lives/b")).toBe(false);
    expect(isPosterHop("/zutopia/songs", "/zutopia/lives/a")).toBe(false);
  });

  // 일본어·영어 페이지도 목록 ↔ 상세는 포스터가 이어지게(접두어를 떼고 비교).
  test("poster-hop-with-lang-prefix", () => {
    expect(isPosterHop("/ja/zutopia/lives", "/ja/zutopia/lives/zomcra")).toBe(
      true,
    );
    expect(isPosterHop("/en/zutopia/lives/zomcra", "/en/zutopia/lives")).toBe(
      true,
    );
  });
});
