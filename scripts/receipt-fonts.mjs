// 참전 기록 "영수증" 이미지용 픽셀 글꼴을 unicode-range 조각 woff2로 나눠
// src/fonts/receipt/에 씁니다(결과물은 git에 올립니다 — 원본이 바뀔 때만 다시 실행).
// 이미지를 만들 때 font-embed.ts가 이미지에 쓰인 글자가 든 조각만 골라 넣습니다.
//
//   node scripts/receipt-fonts.mjs
//
// - ReceiptPixel  = PixelMplus12 Regular(M+ FONT LICENSE) — 영문·가나·한자
// - ReceiptHangul = Galmuri11(SIL OFL 1.1) — 한글 범위만(나머지 글자는 PixelMplus)
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as hb from "harfbuzzjs";
import subsetFont from "subset-font";
import { toUnicodeRange } from "./unicode-range.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONT_DIR = path.join(ROOT, "src", "fonts");
const OUT_DIR = path.join(FONT_DIR, "receipt");

// OFL·M+ 고지가 name 테이블에 남도록(subset-fonts.mjs와 같다).
const PRESERVED_NAME_IDS = [7, 8, 9, 11, 12, 13, 14];

const HANGUL = [
  [0x1100, 0x11ff],
  [0x3130, 0x318f],
  [0xac00, 0xd7a3],
];
const inRanges = (code, ranges) =>
  ranges.some(([from, to]) => code >= from && code <= to);

/** 글꼴 cmap에 있는 코드포인트 */
function unicodesOf(buffer) {
  const face = new hb.Face(new hb.Blob(buffer));
  return [...face.collectUnicodes()];
}

function chunk(codes, size) {
  const out = [];
  for (let i = 0; i < codes.length; i += size)
    out.push(codes.slice(i, i + size));
  return out;
}

async function main() {
  const pixel = await readFile(path.join(FONT_DIR, "PixelMplus12-Regular.ttf"));
  const galmuri = await readFile(path.join(FONT_DIR, "Galmuri11.woff2"));
  const pixelCodes = unicodesOf(pixel).filter((c) => !inRanges(c, HANGUL));
  // harfbuzzjs는 woff2를 읽지 못해 cmap 대신 한글 범위 전체를 쓴다(Galmuri11은 현대
  // 한글 음절 11,172자를 모두 담는다 — 없는 글자는 subset-font가 알아서 뺀다).
  const hangulCodes = HANGUL.flatMap(([from, to]) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i),
  );

  const jobs = [];
  const base = pixelCodes.filter(
    (c) => c < 0x3400 || (c >= 0xff00 && c <= 0xffef),
  );
  jobs.push({
    family: "ReceiptPixel",
    file: "pixel-base.woff2",
    source: pixel,
    codes: base,
  });
  const cjk = pixelCodes.filter((c) => c >= 0x3400 && c <= 0x9fff);
  for (let start = 0x3400; start <= 0x9fff; start += 0x400) {
    const codes = cjk.filter((c) => c >= start && c < start + 0x400);
    if (codes.length === 0) continue;
    jobs.push({
      family: "ReceiptPixel",
      file: `pixel-cjk-${start.toString(16)}.woff2`,
      source: pixel,
      codes,
      // 블록 전체를 범위로(글자 단위로 나열하면 CSS가 40KB를 넘는다). 글꼴에 없는
      // 글자는 브라우저가 다음 글꼴로 넘긴다.
      range: `U+${start.toString(16).toUpperCase()}-${(start + 0x3ff).toString(16).toUpperCase()}`,
    });
  }
  const rest = pixelCodes.filter((c) => !base.includes(c) && !cjk.includes(c));
  if (rest.length)
    jobs.push({
      family: "ReceiptPixel",
      file: "pixel-rest.woff2",
      source: pixel,
      codes: rest,
    });
  chunk(hangulCodes, Math.ceil(hangulCodes.length / 4)).forEach((codes, i) =>
    jobs.push({
      family: "ReceiptHangul",
      file: `hangul-${i + 1}.woff2`,
      source: galmuri,
      codes,
    }),
  );

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });
  const rules = [];
  let total = 0;
  for (const job of jobs) {
    const text = job.codes.map((c) => String.fromCodePoint(c)).join("");
    const subset = await subsetFont(job.source, text, {
      targetFormat: "woff2",
      preserveNameIds: PRESERVED_NAME_IDS,
      glyphNames: true,
    });
    await writeFile(path.join(OUT_DIR, job.file), subset);
    total += subset.length;
    console.log(
      `  ${job.file.padEnd(24)} ${(subset.length / 1024).toFixed(0).padStart(4)}KB`,
    );
    rules.push(
      `@font-face {\n  font-family: "${job.family}";\n  src: url("./${job.file}") format("woff2");\n  font-weight: 400;\n  font-style: normal;\n  font-display: block;\n  unicode-range: ${job.range ?? toUnicodeRange(job.codes)};\n}`,
    );
  }
  await writeFile(
    path.join(OUT_DIR, "receipt-fonts.css"),
    `/* scripts/receipt-fonts.mjs가 만든 파일 — 직접 고치지 않는다. */\n${rules.join("\n")}\n`,
  );
  console.log(`합계 ${(total / 1024).toFixed(0)}KB`);
}

await main();
