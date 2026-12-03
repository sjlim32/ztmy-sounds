import { describe, expect, it } from "vitest";
import { edgeFadeMask } from "@/lib/use-scroll-edges";

describe("edgeFadeMask", () => {
  it("가려진 쪽이 없으면 흐리지 않는다", () => {
    expect(edgeFadeMask({ left: false, right: false })).toBeUndefined();
  });

  it("가려진 쪽 끝만 흐린다", () => {
    expect(edgeFadeMask({ left: false, right: true })).toBe(
      "linear-gradient(to right, #000, #000 calc(100% - 2rem), transparent)",
    );
    expect(edgeFadeMask({ left: true, right: false })).toBe(
      "linear-gradient(to right, transparent, #000 2rem, #000)",
    );
    expect(edgeFadeMask({ left: true, right: true })).toBe(
      "linear-gradient(to right, transparent, #000 2rem, #000 calc(100% - 2rem), transparent)",
    );
  });
});
