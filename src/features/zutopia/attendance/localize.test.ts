import { describe, expect, test } from "vitest";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { unitDetail, unitPlace, unitTitle } from "./localize";
import { formatDateWithWeekday } from "./components/date-format";

const unit = {
  title: "INTENSE II",
  titleKo: "인텐스 II",
  titleEn: null,
  city: "오사카",
  regionOriginal: "大阪",
} as LiveUnit;

describe("공연 표시", () => {
  test("unit-title-and-place", () => {
    expect(unitTitle(unit, "ja")).toBe("INTENSE II");
    expect(unitTitle(unit, "en")).toBe("INTENSE II");
    expect(unitTitle({ ...unit, titleEn: "Intense 2" }, "en")).toBe(
      "Intense 2",
    );
    expect(unitTitle(unit, "ko")).toBe("인텐스 II");
    expect(unitPlace(unit, "en")).toBe("大阪");
    expect(unitPlace(unit, "ko")).toBe("오사카");
    expect(unitPlace({ ...unit, regionOriginal: null }, "ja")).toBe("오사카");
    // 온라인 공연은 도시 자리에 "온라인 라이브" — 그 언어 문구로.
    const online = { ...unit, city: "온라인 라이브", regionOriginal: null };
    expect(unitPlace(online, "ja")).toBe("オンラインライブ");
    expect(unitPlace(online, "en")).toBe("Online live");
    expect(unitPlace(online, "ko")).toBe("온라인 라이브");
  });
  test("date-weekday-by-lang", () => {
    expect(formatDateWithWeekday("2026-03-14")).toBe("2026.03.14 (토)");
    expect(formatDateWithWeekday("2026-03-14", "ja")).toBe("2026.03.14 (土)");
    expect(formatDateWithWeekday("2026-03-14", "en")).toBe("2026.03.14 (Sat)");
  });
});

describe("unitDetail", () => {
  test("unit-detail-localizes-generated-show-label", () => {
    const show = { ...unit, dayNumber: 2, showLabel: "1회차" } as LiveUnit;
    expect(unitDetail(show, "ko")).toBe("오사카 DAY 2 1회차");
    expect(unitDetail(show, "ja")).toBe("大阪 DAY 2 1回目");
    expect(unitDetail(show, "en")).toBe("大阪 DAY 2 Show 1");
  });
  test("unit-detail-keeps-named-show-label", () => {
    const show = { ...unit, dayNumber: null, showLabel: "昼の部" } as LiveUnit;
    expect(unitDetail(show, "en")).toBe("大阪 昼の部");
    expect(unitDetail({ ...unit, dayNumber: null } as LiveUnit, "ja")).toBe(
      "大阪",
    );
  });
});
