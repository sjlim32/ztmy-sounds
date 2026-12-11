import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

/**
 * 일본어·영어판이 있는 화면(참전 기록 + 사이트 공통 셸)의 소스에 한글 문구가 남으면
 * 실패한다 — 사전(src/i18n/dictionaries)에서 빠진 문구가 일본어·영어 화면에 한국어로
 * 섞이지 않게. 주석은 지우고 본다. 한글이 있어야 하는 파일은 EXCEPTIONS에 이유와 함께.
 */
const ROOT = join(__dirname, "..", "..");

const SHELL_FILES = [
  "src/app/site-shell.tsx",
  "src/components/SiteHeader.tsx",
  "src/components/mobile/MobileHeader.tsx",
  "src/components/InstallPromptBanner.tsx",
  "src/components/LangSwitcher.tsx",
  "src/components/SidePanel.tsx",
  "src/components/ScrollToTopButton.tsx",
  "src/components/site-pages.ts",
  "src/features/zutopia/nav.ts",
  "src/features/zutopia/components/ZutopiaHeaderNav.tsx",
  "src/features/zutopia/search/components/ZutopiaSearchButton.tsx",
  "src/lib/in-app-browser.ts",
];

const EXCEPTIONS: Record<string, string> = {
  "src/features/zutopia/attendance/share/receipt/receipt-labels.ts":
    "한국어 영수증 항목 이름(영수증 언어 토글의 한국어)",
  "src/features/zutopia/attendance/share/receipt/receipt-regions.ts":
    "데이터의 한글 도시명 → 영어·일본어 대응표의 키",
  "src/features/zutopia/attendance/share/receipt/receipt-data.ts":
    "한글 글자를 찾는 정규식(한국어 영수증 글꼴 나누기)",
};

function sourceFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(join(ROOT, path)).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

/** 블록 주석(JSX 주석 포함)과 줄 주석을 지운다(문자열 안 "//"는 남긴다 — 주소 등). */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

function hangulLines(source: string): string[] {
  return stripComments(source)
    .split("\n")
    .filter((line) => /[가-힣]/.test(line))
    .map((line) => line.trim());
}

describe("번역 범위에 한글 문구가 없다", () => {
  test("strip-comments-keeps-code", () => {
    expect(
      hangulLines('// 주석\nconst a = "문구";\n/* 블록\n주석 */ {/* 주석 */}'),
    ).toEqual(['const a = "문구";']);
    expect(hangulLines('const url = "https://a.b"; // 주석')).toEqual([]);
  });

  test("no-hangul-in-translated-scope", () => {
    const files = [
      ...SHELL_FILES,
      ...sourceFiles("src/features/zutopia/attendance"),
    ].filter((path) => !(path in EXCEPTIONS));
    const found = files.flatMap((path) =>
      hangulLines(readFileSync(join(ROOT, path), "utf8")).map(
        (line) => `${path}: ${line}`,
      ),
    );
    expect(found).toEqual([]);
  });
});
