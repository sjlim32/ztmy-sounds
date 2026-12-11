import { describe, expect, test } from "vitest";
import { formatVisitLabel } from "./visit";

describe("formatVisitLabel", () => {
  test("visit-label-by-lang", () => {
    expect(formatVisitLabel(2)).toBe("두 번째 내한");
    expect(formatVisitLabel(0)).toBe("내한 공연");
    expect(formatVisitLabel(2, "ja")).toBe("2回目の来韓");
    expect(formatVisitLabel(3, "en")).toBe("3rd Korea visit");
    expect(formatVisitLabel(0, "en")).toBe("Korea show");
  });
});
