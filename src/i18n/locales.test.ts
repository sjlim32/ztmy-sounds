import { describe, expect, test } from "vitest";
import {
  isHomePath,
  hasLocalizedPage,
  langRedirectTarget,
  langFromPath,
  langSwitchHref,
  localizedHref,
  pickBrowserLang,
  stripLangPrefix,
} from "./locales";

describe("주소의 언어", () => {
  test("lang-from-path", () => {
    expect(langFromPath("/ja/zutopia/attendance")).toBe("ja");
    expect(langFromPath("/en")).toBe("en");
    expect(langFromPath("/zutopia/attendance")).toBe("ko");
    expect(langFromPath("/japan")).toBe("ko");
  });
  test("strip-lang-prefix", () => {
    expect(stripLangPrefix("/ja/zutopia/attendance")).toBe(
      "/zutopia/attendance",
    );
    expect(stripLangPrefix("/en")).toBe("/");
    expect(stripLangPrefix("/zutopia/songs")).toBe("/zutopia/songs");
  });
  test("localized-href-only-for-translated-pages", () => {
    expect(localizedHref("/zutopia/attendance", "ja")).toBe(
      "/ja/zutopia/attendance",
    );
    expect(localizedHref("/guide", "ja")).toBe("/guide");
    expect(localizedHref("/zutopia/attendance", "ko")).toBe(
      "/zutopia/attendance",
    );
    expect(hasLocalizedPage("/zutopia/attendance/")).toBe(true);
  });
  test("localized-prefix-paths", () => {
    expect(hasLocalizedPage("/")).toBe(true);
    expect(hasLocalizedPage("/zutopia")).toBe(true);
    expect(hasLocalizedPage("/zutopia/lives/abc")).toBe(true);
    expect(hasLocalizedPage("/zutopia/songs?song=x")).toBe(true);
    expect(hasLocalizedPage("/guide")).toBe(false);
    expect(hasLocalizedPage("/zutopia-old")).toBe(false);
    expect(hasLocalizedPage("/info")).toBe(false);
  });

  test("localized-href-keeps-query-and-hash", () => {
    expect(localizedHref("/zutopia/songs?song=x", "ja")).toBe(
      "/ja/zutopia/songs?song=x",
    );
    expect(localizedHref("/zutopia/lives/a#2026-01-15", "en")).toBe(
      "/en/zutopia/lives/a#2026-01-15",
    );
    expect(localizedHref("/", "ja")).toBe("/ja");
    expect(localizedHref("/guide", "ja")).toBe("/guide");
  });

  test("lang-switch-href", () => {
    expect(langSwitchHref("/zutopia/attendance", "en")).toBe(
      "/en/zutopia/attendance",
    );
    expect(langSwitchHref("/zutopia/attendance", "ko")).toBe(
      "/zutopia/attendance",
    );
  });
});

describe("pickBrowserLang", () => {
  test("browser-lang-prefers-korean-anywhere", () => {
    expect(pickBrowserLang(["en-US", "ko-KR"])).toBe("ko");
    expect(pickBrowserLang(["ja-JP", "en"])).toBe("ja");
    expect(pickBrowserLang(["en-GB", "ja"])).toBe("en");
    expect(pickBrowserLang(["zh-TW", "es"])).toBe("en");
    expect(pickBrowserLang([])).toBe("ko");
  });
});

describe("langRedirectTarget", () => {
  const base = {
    path: "/zutopia/attendance",
    search: "?code=ZT1x",
    hash: "#manage",
    saved: null,
    languages: ["ko"],
    userAgent: "Mozilla/5.0 (iPhone)",
  };
  test("lang-redirect-follows-saved-on-soft-navigation", () => {
    expect(langRedirectTarget({ ...base, saved: "ja" })).toBe(
      "/ja/zutopia/attendance?code=ZT1x#manage",
    );
    expect(
      langRedirectTarget({ ...base, saved: "ko", languages: ["en"] }),
    ).toBeNull();
    expect(langRedirectTarget({ ...base, languages: ["en-US"] })).toBe(
      "/en/zutopia/attendance?code=ZT1x#manage",
    );
    expect(
      langRedirectTarget({ ...base, path: "/guide", saved: "ja" }),
    ).toBeNull();
    expect(
      langRedirectTarget({ ...base, saved: "ja", userAgent: "Googlebot/2.1" }),
    ).toBeNull();
  });
});

describe("isHomePath", () => {
  test("한국어·일본어·영어 메인은 메인", () => {
    expect(isHomePath("/")).toBe(true);
    expect(isHomePath("/ja")).toBe(true);
    expect(isHomePath("/en")).toBe(true);
  });
  test("다른 페이지는 메인이 아님", () => {
    expect(isHomePath("/zutopia")).toBe(false);
    expect(isHomePath("/ja/zutopia")).toBe(false);
    expect(isHomePath("/japan")).toBe(false);
  });
});
