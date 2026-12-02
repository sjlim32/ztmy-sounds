import { describe, expect, it } from "vitest";
import { getDaysRemaining } from "@/features/info/data/ticket-schedule";

const kst = (iso: string) => Date.parse(`${iso}+09:00`);

describe("getDaysRemaining", () => {
  const deadline = "2026-12-06T23:59:59+09:00";

  it("한국 날짜 차이로 센다(시각과 무관)", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-02T00:30:00"))).toBe(4);
    expect(getDaysRemaining(deadline, kst("2026-12-02T23:30:00"))).toBe(4);
  });

  it("마감 당일은 0", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-06T10:00:00"))).toBe(0);
  });

  it("지나면 0에서 멈춘다", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-08T10:00:00"))).toBe(0);
  });
});
