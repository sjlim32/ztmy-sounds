import { SHARE_PIXEL_RATIO, SHARE_SIZE } from "./layout";
import { buildFontEmbedCss } from "./font-embed";
import type { ImageFormat } from "./image-format";
import { RECEIPT_WIDTH } from "./receipt/ReceiptImage";

/** 영수증 글꼴 — 쓰인 글자의 조각을 캡처 전에 확실히 받는다. */
const RECEIPT_FONTS = ["ReceiptPixel", "ReceiptHangul"];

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
 * 실제 높이. 둘 다 SHARE_PIXEL_RATIO배로 저장한다.
 */
export async function captureImage(
  node: HTMLElement,
  format: ImageFormat,
): Promise<Blob> {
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
  const blob = await toBlob(node, {
    width: receiptMode ? RECEIPT_WIDTH : SHARE_SIZE,
    height: receiptMode ? node.offsetHeight : SHARE_SIZE,
    pixelRatio: SHARE_PIXEL_RATIO,
    // 필요한 글꼴 서브셋만(안 넘기면 글꼴 파일 수백 개, 약 10MB를 받는다).
    fontEmbedCSS,
  });
  if (!blob) throw new Error("empty image");
  return blob;
}
