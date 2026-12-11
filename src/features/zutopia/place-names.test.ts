import { describe, expect, test } from "vitest";
import { countryName, placeName, venueText } from "./place-names";

describe("place-names", () => {
  test("place-name-original-part", () => {
    expect(placeName("千葉 (치바)", "ja")).toBe("千葉");
    expect(
      placeName("幕張メッセ国際展示場 (마쿠하리 멧세 국제전시장)", "en"),
    ).toBe("幕張メッセ国際展示場");
    expect(placeName("Zepp Haneda", "ja")).toBe("Zepp Haneda");
    expect(placeName("千葉 (치바)", "ko")).toBe("치바");
    // 끝 괄호가 한글이 아니면 이름의 일부(영문 병기)라 그대로.
    expect(placeName("Kアリーナ横浜 (K-Arena Yokohama)", "ja")).toBe(
      "Kアリーナ横浜 (K-Arena Yokohama)",
    );
  });

  test("place-name-korean-only-table", () => {
    expect(placeName("서울", "en")).toBe("Seoul");
    expect(placeName("고려대학교 화정체육관", "ja")).toBe(
      "高麗大学校 化汀体育館",
    );
    expect(placeName("서울", "ko")).toBe("서울");
  });

  test("country-name", () => {
    expect(countryName("한국", "ja")).toBe("韓国");
    expect(countryName("대만", "en")).toBe("Taiwan");
    expect(countryName("일본", "ko")).toBe("일본");
  });

  // 공연장 표시(투어 티켓·그림 설명·공연 정보 카드) — 괄호 없는 한글 공연장도 표를 거친다.
  test("venue-text-by-lang", () => {
    expect(venueText("고려대학교 화정체육관", "ko")).toBe(
      "고려대학교 화정체육관",
    );
    expect(venueText("고려대학교 화정체육관", "ja")).toBe(
      "高麗大学校 化汀体育館",
    );
    expect(venueText("고려대학교 화정체육관", "en")).toBe(
      "Korea University Hwajeong Gymnasium",
    );
    expect(venueText("日本武道館 (일본무도관)", "ko")).toBe("일본무도관");
    expect(venueText("日本武道館 (일본무도관)", "en")).toBe("日本武道館");
    expect(venueText("Kアリーナ横浜 (K-Arena Yokohama)", "ja")).toBe(
      "Kアリーナ横浜",
    );
  });
});
