import { describe, expect, test } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import {
  entryTypeLabel,
  liveEntryTitle,
  summarizeEntryTypes,
  type ZutopiaEntry,
} from "@/features/zutopia/types";

const entry = (type?: ZutopiaEntry["type"]): ZutopiaEntry => ({
  slug: "x",
  label: "x",
  name: "x",
  date: "",
  thumbnail: "",
  type,
});

describe("summarizeEntryTypes", () => {
  const entries = [entry("tour"), entry("tour"), entry("festival"), entry()];

  test("summarize-entry-types-by-lang", () => {
    const ja = getDictionary("ja").zutopia;
    expect(summarizeEntryTypes(entries, ja)).toBe(
      `${ja.summary.tours(2)} · ${ja.summary.lives(1)}`,
    );
    expect(summarizeEntryTypes(entries, getDictionary("ko").zutopia)).toBe(
      "투어 2 · 공연 1",
    );
    expect(
      summarizeEntryTypes([entry(), entry()], getDictionary("en").zutopia),
    ).toBe("2 items");
  });

  test("entry-type-label-by-lang", () => {
    expect(entryTypeLabel("tour", getDictionary("ko").zutopia)).toBe("투어");
    expect(entryTypeLabel("festival", getDictionary("en").zutopia)).toBe(
      "Festival",
    );
  });
});

describe("liveEntryTitle", () => {
  test("live-entry-title-and-date-by-lang", () => {
    const item = {
      ...entry("tour"),
      label: "좀크라",
      name: "ZOMCRA",
      titleEn: "Zombie Craft",
    };
    expect(liveEntryTitle(item, "ko")).toBe("좀크라");
    expect(liveEntryTitle(item, "ja")).toBe("ZOMCRA");
    expect(liveEntryTitle(item, "en")).toBe("Zombie Craft");
    expect(liveEntryTitle({ ...item, titleEn: null }, "en")).toBe("ZOMCRA");
  });
});
