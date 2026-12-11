import { describe, expect, it } from "vitest";
import { eventText, originEvent, visitEvent } from "@/data/event";

// event-text-by-lang — 투어 이름·장소 문구는 데이터의 언어별 값, 날짜 문구는 날짜에서 만든다.
describe("eventText", () => {
  it("한국어는 지금 표시값 그대로", () => {
    expect(eventText(originEvent, "ko")).toEqual({
      tourName: "아피쿠라 전기 「アピクラ電機」",
      place: "전국 홀 투어",
      placeDesc: "23개 도시",
      dateDisplay: "1월 15일 ~ 5월 23일",
    });
    expect(eventText(visitEvent, "ko").dateDisplay).toBe("2026.09.06");
  });

  it("일본어·영어 값을 고른다", () => {
    expect(eventText(originEvent, "ja")).toEqual({
      tourName: "アピクラ電機",
      place: "全国ホールツアー",
      placeDesc: "23都市",
      dateDisplay: "1月15日〜5月23日",
    });
    expect(eventText(originEvent, "en")).toEqual({
      tourName: "APICULA-DENKI",
      place: "Nationwide hall tour",
      placeDesc: "23 cities",
      dateDisplay: "Jan 15 – May 23",
    });
    expect(eventText(visitEvent, "ja").tourName).toBe(
      "SOUND PLANET FESTIVAL 2026",
    );
    expect(eventText(visitEvent, "en").dateDisplay).toBe("2026.09.06");
  });
});
