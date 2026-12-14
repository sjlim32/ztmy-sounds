import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { parseUnicodeRange } from "@/features/zutopia/attendance/share/font-embed";

const FONT_DIR = path.resolve(__dirname, "../../../../../fonts/receipt");
const CSS_FILE = path.join(FONT_DIR, "receipt-fonts.css");

interface Face {
  family: string;
  url: string;
  range: [number, number][];
}

function faces(): Face[] {
  const css = readFileSync(CSS_FILE, "utf8");
  return [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(([, body]) => ({
    family: /font-family:\s*"([^"]+)"/.exec(body)?.[1] ?? "",
    url: /url\("([^"]+)"\)\s*format\("woff2"\)/.exec(body)?.[1] ?? "",
    range: parseUnicodeRange(/unicode-range:\s*([^;]+);/.exec(body)?.[1] ?? ""),
  }));
}

const covers = (list: Face[], char: string) => {
  const code = char.codePointAt(0)!;
  return list.some((face) =>
    face.range.some(([from, to]) => code >= from && code <= to),
  );
};

describe("영수증 글꼴 조각", () => {
  test("faces-have-woff2-and-range: 모든 면이 woff2·unicode-range를 갖고 파일이 있다", () => {
    const list = faces();
    expect(list.length).toBeGreaterThan(2);
    for (const face of list) {
      expect(["ReceiptPixel", "ReceiptHangul"]).toContain(face.family);
      expect(face.url).not.toBe("");
      expect(face.range.length).toBeGreaterThan(0);
      expect(existsSync(path.join(FONT_DIR, face.url))).toBe(true);
    }
  });

  test("ranges-do-not-overlap-across-families: 한글 범위는 픽셀 글꼴 범위와 겹치지 않는다", () => {
    const list = faces();
    const pixel = list.filter((f) => f.family === "ReceiptPixel");
    const hangul = list.filter((f) => f.family === "ReceiptHangul");
    for (const h of hangul)
      for (const [hFrom, hTo] of h.range)
        for (const p of pixel)
          for (const [pFrom, pTo] of p.range)
            expect(hTo < pFrom || pTo < hFrom).toBe(true);
  });

  test("covers-core-chars: 영수증에 꼭 나오는 글자가 조각에 들어 있다", () => {
    const list = faces();
    const pixel = list.filter((f) => f.family === "ReceiptPixel");
    const hangul = list.filter((f) => f.family === "ReceiptHangul");
    for (const char of "A0~→×·ずっと真夜中成仏待オンライン")
      expect(covers(pixel, char)).toBe(true);
    for (const char of "들은곡온라인") expect(covers(hangul, char)).toBe(true);
  });

  test("no-ztmy-moji-font-in-repo: 즛토마요 문자 글꼴 파일은 저장소에 없다", () => {
    const files = execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard"],
      {
        encoding: "utf8",
      },
    ).split("\n");
    expect(files.filter((f) => /ztmy_moji|\.otf$/i.test(f))).toEqual([]);
  });
});
