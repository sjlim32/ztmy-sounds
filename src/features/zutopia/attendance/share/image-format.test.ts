import { describe, expect, test } from "vitest";
import { canMakeImage, imageFileName, parseImageFormat } from "./image-format";

describe("image-format", () => {
  test("저장값이 receipt일 때만 영수증, 그 밖엔 정사각형", () => {
    expect(parseImageFormat("receipt")).toBe("receipt");
    expect(parseImageFormat(null)).toBe("square");
    expect(parseImageFormat("x")).toBe("square");
  });

  test("형식별 파일 이름", () => {
    expect(imageFileName("receipt")).toBe("ztmy-live-receipt.png");
    expect(imageFileName("square")).toBe("ztmy-live-attendance.png");
  });
});

describe("canMakeImage", () => {
  test("영수증은 체크가 있으면 들은 곡이 0곡이어도 만들 수 있다", () => {
    expect(canMakeImage("receipt", { attendedCount: 1, heardCount: 0 })).toBe(
      true,
    );
    expect(canMakeImage("receipt", { attendedCount: 0, heardCount: 0 })).toBe(
      false,
    );
  });

  test("정사각형은 들은 곡이 있어야 한다", () => {
    expect(canMakeImage("square", { attendedCount: 1, heardCount: 0 })).toBe(
      false,
    );
    expect(canMakeImage("square", { attendedCount: 1, heardCount: 3 })).toBe(
      true,
    );
  });
});
