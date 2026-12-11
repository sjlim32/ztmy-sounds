import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/seo";
import { withLanguageAlternates } from "./sitemap-entries";

describe("withLanguageAlternates", () => {
  it("sitemap-lang-alternates", () => {
    const entry = {
      url: `${SITE_URL}/zutopia/stats`,
      changeFrequency: "weekly" as const,
      priority: 0.3,
    };
    const result = withLanguageAlternates(entry, "/zutopia/stats");
    expect(result).toHaveLength(3);
    expect(result[0].url).toBe(`${SITE_URL}/zutopia/stats`);
    expect(result[1].url).toBe(`${SITE_URL}/ja/zutopia/stats`);
    expect(result[2].url).toBe(`${SITE_URL}/en/zutopia/stats`);
    for (const item of result) {
      expect(item.alternates?.languages).toEqual({
        ko: `${SITE_URL}/zutopia/stats`,
        ja: `${SITE_URL}/ja/zutopia/stats`,
        en: `${SITE_URL}/en/zutopia/stats`,
      });
      expect(item.priority).toBe(0.3);
      expect(item.changeFrequency).toBe("weekly");
    }
  });

  it("sitemap-home-alternates", () => {
    const result = withLanguageAlternates({ url: `${SITE_URL}/` }, "/");
    expect(result.map((item) => item.url)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/ja`,
      `${SITE_URL}/en`,
    ]);
  });

  it("sitemap-unlocalized-single", () => {
    const entry = { url: `${SITE_URL}/guide`, priority: 0.8 };
    const result = withLanguageAlternates(entry, "/guide");
    expect(result).toEqual([entry]);
    expect(result[0].alternates).toBeUndefined();
  });
});
