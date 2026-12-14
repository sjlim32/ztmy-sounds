import { SHARE_PIXEL_RATIO } from "./layout";

/**
 * 이미지 만들기(capture.ts)의 판단 규칙 — 브라우저 없이 테스트할 수 있게 따로 둔다.
 *
 * html-to-image는 노드를 SVG(foreignObject)에 담아 canvas에 그린다. WebKit(아이폰의 모든
 * 브라우저·맥 Safari)은 SVG 안 그림을 아직 디코딩하지 못한 채 그리면 그 그림을 건너뛰거나
 * 통째로 빈 canvas를 내고, 오류 없이 그대로 PNG가 된다(로고·커버가 빠진 이미지, 투명해서
 * 까맣게 보이는 영수증). 그래서 WebKit은 한 번 미리 그려 두고, 만든 PNG를 표본 픽셀로
 * 검사해 비었거나 그림이 빠졌으면 다시 그린다.
 */

/** iOS canvas 한 장의 최대 넓이(4096²) — 넘으면 오류 없이 빈 canvas가 된다. */
export const IOS_CANVAS_AREA = 16_777_216;

/** WebKit인지 — 아이폰·아이패드는 브라우저 이름과 상관없이 모두 WebKit. */
export function needsWarmup(userAgent: string): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return (
    /AppleWebKit/.test(userAgent) &&
    !/Chrome|Chromium|Edg|Android|Firefox/.test(userAgent)
  );
}

/**
 * 저장 배율 — 기본 SHARE_PIXEL_RATIO(2배), 그림이 iOS canvas 넓이 한도를 넘으면 한도에 맞게 낮춘다
 * (아주 긴 영수증). 소수 둘째 자리에서 내림.
 */
export function capturePixelRatio(width: number, height: number): number {
  const fit = Math.sqrt(IOS_CANVAS_AREA / (width * height));
  return Math.min(SHARE_PIXEL_RATIO, Math.floor(fit * 100) / 100);
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 사각형 안쪽(가장자리에서 inset 비율만큼 들어간 곳)의 n×n 표본 점 */
export function gridPoints(
  rect: Rect,
  n: number,
  inset: number,
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const left = rect.x + rect.width * inset;
  const top = rect.y + rect.height * inset;
  const spanX = rect.width * (1 - inset * 2);
  const spanY = rect.height * (1 - inset * 2);
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++)
      points.push({
        x: Math.round(left + (n === 1 ? spanX / 2 : (spanX * col) / (n - 1))),
        y: Math.round(top + (n === 1 ? spanY / 2 : (spanY * row) / (n - 1))),
      });
  return points;
}

/** 표본(RGBA)이 모두 같은 색인가 — 그림 자리가 한 색이면 그림이 빠진 것. */
export function isUniform(samples: number[][], tolerance = 8): boolean {
  const [first] = samples;
  if (!first) return false;
  return samples.every((pixel) =>
    pixel.every((value, i) => Math.abs(value - first[i]) <= tolerance),
  );
}

/** 표본이 모두 투명인가 — 전부 투명이면 아무것도 그려지지 않은 canvas. */
export function allTransparent(samples: number[][]): boolean {
  return samples.length > 0 && samples.every((pixel) => pixel[3] === 0);
}

/**
 * canvas 읽기 확인용 색 — 작은 canvas에 칠하고 다시 읽어, 브라우저가 canvas 읽기를
 * 막는지(Firefox 핑거프린팅 저항·강화 설정, Tor·LibreWolf 등) 본다. 막히면 읽은 값이
 * 무작위라 html-to-image가 만든 PNG도 가짜 줄무늬가 된다(검사도 우연히 통과하거나
 * 우연히 실패한다). 기본 핑거프린팅 보호는 몇 픽셀만 살짝 바꿔서 통과한다.
 */
export const PROBE_COLOR: readonly [number, number, number] = [10, 200, 30];

/** 읽은 RGBA 값에서 확인 색과 다른 픽셀이 절반이 넘으면(또는 비었으면) 막힌 것. */
export function readbackBlocked(
  pixels: ArrayLike<number>,
  tolerance = 8,
): boolean {
  const count = Math.floor(pixels.length / 4);
  if (count === 0) return true;
  const [r, g, b] = PROBE_COLOR;
  let off = 0;
  for (let i = 0; i < count * 4; i += 4)
    if (
      Math.abs(pixels[i] - r) > tolerance ||
      Math.abs(pixels[i + 1] - g) > tolerance ||
      Math.abs(pixels[i + 2] - b) > tolerance ||
      pixels[i + 3] < 255 - tolerance
    )
      off++;
  return off > count / 2;
}
