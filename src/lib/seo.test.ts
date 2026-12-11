import { describe, expect, test } from "vitest";
import { FEED_ALTERNATE_TYPES, pageAlternates } from "./seo";

describe("seo", () => {
  test("page-alternates-languages", () => {
    expect(pageAlternates("/zutopia/stats", "ja")).toEqual({
      canonical: "/ja/zutopia/stats",
      languages: {
        ko: "/zutopia/stats",
        ja: "/ja/zutopia/stats",
        en: "/en/zutopia/stats",
        "x-default": "/zutopia/stats",
      },
      types: FEED_ALTERNATE_TYPES,
    });
    expect(pageAlternates("/", "en").canonical).toBe("/en");
    expect(pageAlternates("/zutopia/stats").canonical).toBe("/zutopia/stats");
  });

  test("page-alternates-unlocalized-has-no-languages", () => {
    expect(pageAlternates("/guide/abc")).toEqual({
      canonical: "/guide/abc",
      types: FEED_ALTERNATE_TYPES,
    });
  });
});
