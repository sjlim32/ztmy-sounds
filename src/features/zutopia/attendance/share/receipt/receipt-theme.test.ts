import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  RECEIPT_THEMES,
  receiptPalette,
  type ReceiptTheme,
} from "./receipt-theme";

/** WCAG 상대 휘도 대비 */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("영수증 테마", () => {
  test("라이트·다크 두 가지, 기본은 라이트(첫째)", () => {
    expect(RECEIPT_THEMES).toEqual(["light", "dark"]);
  });

  test("다크는 종이가 어둡고 글자가 밝다", () => {
    const dark = receiptPalette("dark");
    expect(contrast(dark.paper, "#000000")).toBeLessThan(1.5);
    expect(contrast(dark.ink, "#ffffff")).toBeLessThan(1.5);
  });

  test.each(RECEIPT_THEMES)(
    "%s — 본문·보라·회색 글자가 종이 위에서 읽힌다",
    (theme: ReceiptTheme) => {
      const palette = receiptPalette(theme);
      expect(contrast(palette.ink, palette.paper)).toBeGreaterThanOrEqual(7);
      expect(contrast(palette.purple, palette.paper)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrast(palette.gray, palette.paper)).toBeGreaterThanOrEqual(3);
    },
  );

  test.each(RECEIPT_THEMES)(
    "%s — 로고 파일이 public에 있다",
    (theme: ReceiptTheme) => {
      const { logo } = receiptPalette(theme);
      expect(existsSync(join(process.cwd(), "public", logo))).toBe(true);
    },
  );
});
