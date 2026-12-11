// 영수증 ①⑦ 줄의 즛토마요 문자(ZTMY_MOJI)를 SVG path 데이터로 바꿔
// src/features/zutopia/attendance/share/receipt/ztmy-moji-paths.ts에 씁니다.
// 글꼴은 공식 배포("PC에 설치해 자유롭게, 상업 이용 금지")라 파일을 저장소·사이트에
// 올리지 않고, 고정 문구 두 줄의 모양만 그림으로 넣습니다.
//
//   node scripts/ztmy-moji-paths.mjs /path/to/ZTMY_MOJI-R.otf
//
// 원본: https://zutomayo.net/themes/zutomayo/_assets/download/ztmy_font/ZTMY_MOJI-R.otf
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as hb from "harfbuzzjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = path.join(
  ROOT,
  "src/features/zutopia/attendance/share/receipt/ztmy-moji-paths.ts",
);

const LINES = {
  MOJI_TITLE: "ずっとまよなかでいいのに",
  MOJI_FAREWELL: "またらいぶでおあいしましょう",
};

const fontPath = process.argv[2];
if (!fontPath) {
  console.error(
    "사용법: node scripts/ztmy-moji-paths.mjs <ZTMY_MOJI-R.otf 경로>",
  );
  process.exit(1);
}

const face = new hb.Face(new hb.Blob(await readFile(fontPath)));
const font = new hb.Font(face);
const { ascender } = font.hExtents();

function shapeLine(text) {
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  let x = 0;
  const glyphs = [];
  for (const glyph of buffer.getGlyphInfosAndPositions()) {
    const d = font.glyphToPath(glyph.codepoint);
    if (d) glyphs.push({ x: x + (glyph.xOffset ?? 0), d });
    x += glyph.xAdvance ?? 0;
  }
  return { width: x, upem: face.upem, ascender, glyphs };
}

const body = Object.entries(LINES)
  .map(
    ([name, text]) =>
      `/** 「${text}」 */\nexport const ${name}: MojiLine = ${JSON.stringify(shapeLine(text))};`,
  )
  .join("\n\n");

await writeFile(
  OUT_FILE,
  `// scripts/ztmy-moji-paths.mjs가 만든 파일 — 직접 고치지 않는다.
// 즛토마요 문자(ZTMY_MOJI, 공식 배포 글꼴)의 고정 문구 두 줄을 path로 바꾼 것.
// 글꼴 파일은 저장소·사이트에 넣지 않는다.

/** 글꼴 단위(y는 위쪽이 +) — 그릴 때 scale(1,-1)로 뒤집는다. */
export interface MojiLine {
  width: number;
  upem: number;
  ascender: number;
  glyphs: { x: number; d: string }[];
}

${body}
`,
);
console.log(`${path.relative(ROOT, OUT_FILE)} 작성`);
