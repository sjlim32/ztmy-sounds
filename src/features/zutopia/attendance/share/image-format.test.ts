import { describe, expect, test } from "vitest";
import { imageFileName, parseImageFormat } from "./image-format";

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
