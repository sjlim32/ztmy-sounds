import { describe, expect, it } from "vitest";
import {
  APIKURA_PERFORMANCES,
  performancePlace,
} from "@/data/tour-performances";
import { PREFECTURES } from "@/features/zutopia/stats/prefectures";

const HANGUL = /[ㄱ-ㆎ가-힣]/;

describe("tour-performances-have-original-names", () => {
  it("모든 공연에 원어 공연장·현 이름이 있다", () => {
    for (const perf of APIKURA_PERFORMANCES) {
      expect(perf.venueOriginal.trim(), perf.date).not.toBe("");
      expect(perf.venueOriginal, perf.date).not.toMatch(HANGUL);
      // 현 이름은 도도부현 표(통계와 같은 표기)에 있는 값 — 영어 이름을 거기서 찾는다.
      expect(
        PREFECTURES.some((pref) => pref.ja === perf.prefOriginal),
        perf.date,
      ).toBe(true);
    }
  });

  it("언어별 공연장·현 이름 — 일본어·영어 공연장은 원어, 영어 현은 로마자", () => {
    const [first] = APIKURA_PERFORMANCES;
    expect(performancePlace(first, "ko")).toEqual({
      venue: "히로시마 문화학원 HBG 홀",
      pref: "히로시마",
    });
    expect(performancePlace(first, "ja")).toEqual({
      venue: "広島文化学園HBGホール",
      pref: "広島",
    });
    expect(performancePlace(first, "en")).toEqual({
      venue: "広島文化学園HBGホール",
      pref: "Hiroshima",
    });
  });
});
