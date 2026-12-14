import { describe, expect, it } from "vitest";
import {
  GOODS_LINEUP,
  GOODS_SALE_SCHEDULE,
  getGoodsRoundState,
} from "@/features/info/data/goods";

const jst = (iso: string) => Date.parse(`${iso}+09:00`);
const round = (id: string) => {
  const found = GOODS_SALE_SCHEDULE.find((r) => r.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("getGoodsRoundState", () => {
  it("시작 전 예정 → 기간 중 판매 중 → 끝나면 종료", () => {
    const general = round("preorder-general");
    expect(getGoodsRoundState(general, jst("2026-12-07T19:59:00"))).toBe(
      "upcoming",
    );
    expect(getGoodsRoundState(general, jst("2026-12-07T20:00:00"))).toBe(
      "open",
    );
    // 12/13 마감이 12/20(일) 23:59로 연장됨(공식 공지 news/669).
    expect(getGoodsRoundState(general, jst("2026-12-14T12:00:00"))).toBe(
      "open",
    );
    expect(getGoodsRoundState(general, jst("2026-12-20T23:59:00"))).toBe(
      "open",
    );
    expect(getGoodsRoundState(general, jst("2026-12-21T00:00:00"))).toBe(
      "ended",
    );
  });

  it("시작이 정해지지 않은 회차는 끝날 때까지 순차 공지", () => {
    const netOrder = round("net-order");
    expect(getGoodsRoundState(netOrder, jst("2026-12-08T12:00:00"))).toBe(
      "rolling",
    );
    expect(getGoodsRoundState(netOrder, jst("2027-05-23T12:00:00"))).toBe(
      "ended",
    );
  });

  it("끝이 없는 회차는 시작 뒤 계속 판매 중", () => {
    expect(getGoodsRoundState(round("stock"), jst("2027-12-31T12:00:00"))).toBe(
      "open",
    );
  });
});

describe("GOODS_LINEUP", () => {
  it("공식 목록 70줄(색상별)과 개수가 같다", () => {
    const rows = GOODS_LINEUP.flatMap((c) => c.items).reduce(
      (sum, item) => sum + Math.max(1, item.variants?.length ?? 0),
      0,
    );
    expect(rows).toBe(70);
  });
});
