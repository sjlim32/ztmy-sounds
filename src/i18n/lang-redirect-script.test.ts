import { describe, expect, test, vi } from "vitest";
import { buildLangRedirectScript } from "./lang-redirect-script";

/** 스크립트를 가짜 브라우저 값으로 돌려 어디로 옮겼는지(없으면 null) 본다. */
function run({
  pathname,
  search = "",
  hash = "",
  languages = [],
  userAgent = "Mozilla/5.0 (iPhone)",
  saved = null,
  storageThrows = false,
}: {
  pathname: string;
  search?: string;
  hash?: string;
  languages?: string[];
  userAgent?: string;
  saved?: string | null;
  storageThrows?: boolean;
}) {
  let replacedTo: string | null = null;
  const document = { documentElement: { style: { visibility: "" } } };
  const localStorage = {
    getItem: () => {
      if (storageThrows) throw new Error("SecurityError");
      return saved;
    },
  };
  const location = {
    pathname,
    search,
    hash,
    replace: (url: string) => {
      replacedTo = url;
    },
  };
  const navigator = { languages, userAgent };
  new Function(
    "window",
    "document",
    "navigator",
    "localStorage",
    "location",
    buildLangRedirectScript(),
  )({}, document, navigator, localStorage, location);
  return {
    replacedTo,
    hidden: document.documentElement.style.visibility === "hidden",
    document,
  };
}

describe("buildLangRedirectScript", () => {
  test("redirect-by-browser-lang", () => {
    expect(
      run({ pathname: "/zutopia/attendance", languages: ["ja-JP"] }).replacedTo,
    ).toBe("/ja/zutopia/attendance");
  });
  test("redirect-keeps-hash-and-query", () => {
    expect(
      run({
        pathname: "/zutopia/attendance",
        search: "?code=ZT1x",
        hash: "#manage",
        languages: ["en-US"],
      }).replacedTo,
    ).toBe("/en/zutopia/attendance?code=ZT1x#manage");
  });
  test("redirect-saved-wins", () => {
    expect(
      run({
        pathname: "/zutopia/attendance",
        languages: ["ja"],
        saved: "ko",
      }).replacedTo,
    ).toBeNull();
    expect(
      run({
        pathname: "/zutopia/attendance",
        languages: ["ko"],
        saved: "en",
      }).replacedTo,
    ).toBe("/en/zutopia/attendance");
  });
  test("redirect-stays-for-korean-browser", () => {
    expect(
      run({ pathname: "/zutopia/attendance", languages: ["en-US", "ko"] })
        .replacedTo,
    ).toBeNull();
  });
  test("redirect-only-localized-pages", () => {
    expect(
      run({ pathname: "/guide", languages: ["ja"] }).replacedTo,
    ).toBeNull();
  });
  test("redirect-prefix-keeps-query-and-hash", () => {
    expect(
      run({
        pathname: "/zutopia/lives/abc",
        search: "?x=1",
        hash: "#d",
        languages: ["ja"],
      }).replacedTo,
    ).toBe("/ja/zutopia/lives/abc?x=1#d");
  });
  test("redirect-home", () => {
    expect(run({ pathname: "/", languages: ["ja"] }).replacedTo).toBe("/ja");
  });
  test("redirect-skips-unlocalized", () => {
    expect(
      run({ pathname: "/guide/abc", languages: ["ja"] }).replacedTo,
    ).toBeNull();
    expect(
      run({ pathname: "/zutopia-old", languages: ["ja"] }).replacedTo,
    ).toBeNull();
  });
  test("redirect-skips-bots", () => {
    expect(
      run({
        pathname: "/zutopia/attendance",
        languages: ["en-US"],
        userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)",
      }).replacedTo,
    ).toBeNull();
  });
  test("redirect-survives-storage-error", () => {
    expect(
      run({
        pathname: "/zutopia/attendance",
        languages: ["ja"],
        storageThrows: true,
      }).replacedTo,
    ).toBe("/ja/zutopia/attendance");
  });
  test("redirect-hides-before-leaving", () => {
    expect(
      run({ pathname: "/zutopia/attendance/", languages: ["ja"] }).hidden,
    ).toBe(true);
  });
  test("redirect-restores-visibility-if-navigation-stalls", () => {
    vi.useFakeTimers();
    try {
      const { document } = run({
        pathname: "/zutopia/attendance",
        languages: ["ja"],
      });
      expect(document.documentElement.style.visibility).toBe("hidden");
      vi.advanceTimersByTime(3000);
      expect(document.documentElement.style.visibility).toBe("");
    } finally {
      vi.useRealTimers();
    }
  });
});
