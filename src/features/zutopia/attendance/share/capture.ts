import { SHARE_SIZE } from "./layout";
import { buildFontEmbedCss } from "./font-embed";
import type { ImageFormat } from "./image-format";
import { RECEIPT_WIDTH } from "./receipt/ReceiptImage";
import {
  allTransparent,
  capturePixelRatio,
  gridPoints,
  isUniform,
  needsWarmup,
  PROBE_COLOR,
  readbackBlocked,
  type Rect,
} from "./capture-check";

/** 영수증 글꼴 — 쓰인 글자의 조각을 캡처 전에 확실히 받는다. */
const RECEIPT_FONTS = ["ReceiptPixel", "ReceiptHangul"];

/** 검사에서 걸리면 다시 그리는 횟수(첫 번째 포함) */
const MAX_ATTEMPTS = 3;

/**
 * 브라우저가 canvas 읽기를 막아서(핑거프린팅 저항 등) 이미지를 만들 수 없을 때 —
 * 화면은 "다시 시도" 대신 설정 안내를 보여준다.
 */
export class CanvasBlockedError extends Error {
  constructor() {
    super("canvas readback blocked");
    this.name = "CanvasBlockedError";
  }
}

/** 작은 canvas에 확인 색을 칠하고 다시 읽어 canvas 읽기가 막혔는지 본다(capture-check.ts). */
function isCanvasReadbackBlocked(): boolean {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return false;
  const [r, g, b] = PROBE_COLOR;
  context.fillStyle = `rgb(${r}, ${g}, ${b})`;
  context.fillRect(0, 0, 16, 16);
  try {
    return readbackBlocked(context.getImageData(0, 0, 16, 16).data);
  } catch {
    return true;
  }
}

/** 화면 밖 이미지 안의 그림(로고·커버)이 다 받아질 때까지 기다린다(최대 4초). */
async function waitForImages(node: HTMLElement, timeoutMs = 4000) {
  const waitAll = Promise.all(
    [...node.querySelectorAll("img")].map((img) =>
      img.complete && img.naturalWidth > 0
        ? Promise.resolve()
        : img.decode().catch(() => undefined),
    ),
  );
  await Promise.race([
    waitAll,
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

/**
 * 화면 밖에 그려 둔 이미지 노드를 PNG로 — 글꼴·그림을 기다린 뒤 html-to-image로
 * 찍는다. 정사각형은 SHARE_SIZE², 영수증은 폭 RECEIPT_WIDTH·높이는 그려진 노드의
 * 실제 높이. 배율은 기본 2배, 아주 긴 영수증은 iOS canvas 한도에 맞춰 낮춘다.
 *
 * WebKit(아이폰·Safari)은 SVG 안 그림을 첫 번째로 그릴 때 빠뜨리는 일이 있어 한 번 미리
 * 그려 버린다. 만든 PNG는 검사해서(capture-check.ts) 텅 비었거나 그림(로고·커버)이
 * 빠졌으면 다시 그리고, MAX_ATTEMPTS번 모두 그러면 실패로 던진다(화면이 "만들지
 * 못했어요"와 다시 만들기를 보여준다 — 빠진 이미지를 그대로 저장하지 않게).
 * canvas 읽기가 막힌 브라우저는 그리기 전에 CanvasBlockedError로 멈춘다(가짜 무늬
 * 이미지를 저장하지 않게).
 */
export async function captureImage(
  node: HTMLElement,
  format: ImageFormat,
): Promise<Blob> {
  if (isCanvasReadbackBlocked()) throw new CanvasBlockedError();
  const receiptMode = format === "receipt";
  if (receiptMode)
    await Promise.all(
      RECEIPT_FONTS.map((family) =>
        document.fonts.load(`24px "${family}"`, node.textContent ?? ""),
      ),
    );
  await document.fonts.ready;
  await waitForImages(node);
  // 라이브러리는 만들 때 불러온다(페이지 첫 로딩에 싣지 않게).
  const [{ toBlob }, fontEmbedCSS] = await Promise.all([
    import("html-to-image"),
    buildFontEmbedCss(node),
  ]);
  const width = receiptMode ? RECEIPT_WIDTH : SHARE_SIZE;
  const height = receiptMode ? node.offsetHeight : SHARE_SIZE;
  const render = () =>
    toBlob(node, {
      width,
      height,
      pixelRatio: capturePixelRatio(width, height),
      // 필요한 글꼴 서브셋만(안 넘기면 글꼴 파일 수백 개, 약 10MB를 받는다).
      fontEmbedCSS,
    });

  if (needsWarmup(navigator.userAgent)) await render().catch(() => null);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const blob = await render().catch(() => null);
    if (blob && (await looksComplete(blob, node, width, height))) return blob;
  }
  throw new Error("incomplete image");
}

/**
 * 만든 PNG가 제대로 그려졌는지 — 노드 크기(CSS px)로 줄여 그린 뒤 표본 픽셀로 본다.
 * ① 전체 5×5 표본이 모두 투명이면 텅 빈 그림. ② 페이지에서는 받아진 그림(<img>)
 * 자리의 5×5 표본이 한 색이면 그 그림이 빠진 것. 검사를 못 하면(디코딩 실패 등) 통과.
 */
async function looksComplete(
  blob: Blob,
  node: HTMLElement,
  width: number,
  height: number,
): Promise<boolean> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    return true;
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    bitmap.close();
    return true;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const sample = (points: { x: number; y: number }[]) =>
    points.map(({ x, y }) => [
      ...context.getImageData(
        Math.min(x, width - 1),
        Math.min(y, height - 1),
        1,
        1,
      ).data,
    ]);

  try {
    const whole = gridPoints({ x: 0, y: 0, width, height }, 5, 0.1);
    if (allTransparent(sample(whole))) return false;

    const origin = node.getBoundingClientRect();
    for (const img of node.querySelectorAll("img")) {
      // 페이지에서도 못 받은 그림은 다시 그려도 안 나온다 — 검사하지 않는다.
      if (!img.complete || img.naturalWidth === 0) continue;
      const box = img.getBoundingClientRect();
      const rect: Rect = {
        x: box.left - origin.left,
        y: box.top - origin.top,
        width: box.width,
        height: box.height,
      };
      if (rect.width < 8 || rect.height < 8) continue;
      if (isUniform(sample(gridPoints(rect, 5, 0.15)))) return false;
    }
    return true;
  } finally {
    // iOS는 canvas 메모리를 늦게 돌려줘서 바로 비운다.
    canvas.width = 0;
    canvas.height = 0;
  }
}
