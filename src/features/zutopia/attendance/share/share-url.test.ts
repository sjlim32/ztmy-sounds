import { describe, expect, test } from "vitest";
import { attendancePageUrl, defaultReceiptLang } from "./share-url";

describe("attendancePageUrl", () => {
  test("attendance-page-url-by-lang", () => {
    expect(attendancePageUrl("ko")).toBe(
      "https://ztmy-sounds.fans/zutopia/attendance",
    );
    expect(attendancePageUrl("ja")).toBe(
      "https://ztmy-sounds.fans/ja/zutopia/attendance",
    );
    expect(attendancePageUrl("en")).toBe(
      "https://ztmy-sounds.fans/en/zutopia/attendance",
    );
  });
});

describe("defaultReceiptLang", () => {
  test("default-receipt-lang-follows-page", () => {
    expect(defaultReceiptLang("ko")).toBe("en");
    expect(defaultReceiptLang("ja")).toBe("ja");
    expect(defaultReceiptLang("en")).toBe("en");
  });
});
