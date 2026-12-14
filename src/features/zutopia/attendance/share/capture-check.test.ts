import { describe, expect, test } from "vitest";
import {
  IOS_CANVAS_AREA,
  allTransparent,
  capturePixelRatio,
  gridPoints,
  isUniform,
  needsWarmup,
  PROBE_COLOR,
  readbackBlocked,
} from "./capture-check";

const UA = {
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  iphoneChrome:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1",
  iphoneKakao:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.5",
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  macChrome:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  androidChrome:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  windowsEdge:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
  macFirefox:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0",
};

describe("needsWarmup — WebKit(아이폰의 모든 브라우저·맥 Safari)만 미리 한 번 그린다", () => {
  test("아이폰은 Safari·Chrome·인앱 브라우저 모두", () => {
    expect(needsWarmup(UA.iphoneSafari)).toBe(true);
    expect(needsWarmup(UA.iphoneChrome)).toBe(true);
    expect(needsWarmup(UA.iphoneKakao)).toBe(true);
  });
  test("맥 Safari", () => {
    expect(needsWarmup(UA.macSafari)).toBe(true);
  });
  test("Chrome·Edge·Firefox·안드로이드는 아님", () => {
    expect(needsWarmup(UA.macChrome)).toBe(false);
    expect(needsWarmup(UA.androidChrome)).toBe(false);
    expect(needsWarmup(UA.windowsEdge)).toBe(false);
    expect(needsWarmup(UA.macFirefox)).toBe(false);
  });
});

describe("capturePixelRatio — iOS canvas 넓이 한도 안에서 최대 2배", () => {
  test("보통 크기는 2배", () => {
    expect(capturePixelRatio(1080, 1080)).toBe(2);
    expect(capturePixelRatio(600, 2000)).toBe(2);
  });
  test("아주 긴 영수증은 한도에 맞게 낮춘다", () => {
    const ratio = capturePixelRatio(600, 8000);
    expect(ratio).toBeLessThan(2);
    expect(600 * ratio * (8000 * ratio)).toBeLessThanOrEqual(IOS_CANVAS_AREA);
    expect(ratio).toBeGreaterThan(1.8);
  });
});

describe("gridPoints", () => {
  test("안쪽 여백을 두고 n×n 점", () => {
    const points = gridPoints({ x: 0, y: 0, width: 100, height: 100 }, 3, 0.1);
    expect(points).toHaveLength(9);
    expect(points[0]).toEqual({ x: 10, y: 10 });
    expect(points[8]).toEqual({ x: 90, y: 90 });
  });
});

describe("표본 판정", () => {
  test("isUniform — 모두 같은 색(허용 오차 안)이면 그림이 빠진 자리", () => {
    expect(
      isUniform([
        [5, 2, 35, 255],
        [6, 2, 36, 255],
        [5, 3, 35, 255],
      ]),
    ).toBe(true);
    expect(
      isUniform([
        [5, 2, 35, 255],
        [200, 120, 90, 255],
      ]),
    ).toBe(false);
  });
  test("allTransparent — 전부 투명이면 텅 빈 그림", () => {
    expect(
      allTransparent([
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]),
    ).toBe(true);
    expect(
      allTransparent([
        [0, 0, 0, 0],
        [255, 255, 255, 255],
      ]),
    ).toBe(false);
  });
});

describe("readbackBlocked", () => {
  const solid = (count: number, rgba: number[]) =>
    Array.from({ length: count }, () => rgba).flat();
  const [r, g, b] = PROBE_COLOR;

  test("칠한 색이 그대로 읽히면 막히지 않은 것", () => {
    expect(readbackBlocked(solid(256, [r, g, b, 255]))).toBe(false);
  });

  test("기본 핑거프린팅 보호의 작은 노이즈(몇 픽셀, 1~3)는 막힌 것으로 보지 않는다", () => {
    const pixels = solid(256, [r, g, b, 255]);
    pixels[0] += 3;
    pixels[41] -= 2;
    pixels[402] += 1;
    expect(readbackBlocked(pixels)).toBe(false);
  });

  test("핑거프린팅 저항(RFP)처럼 무작위 값이 오면 막힌 것", () => {
    // Firefox RFP에서 실제로 읽힌 앞 두 픽셀 — 칠한 색과 상관없는 값.
    const noise = [43, 16, 54, 162, 198, 91, 119, 211];
    const pixels = Array.from({ length: 256 * 4 }, (_, i) => noise[i % 8]);
    expect(readbackBlocked(pixels)).toBe(true);
  });

  test("빈 결과도 막힌 것", () => {
    expect(readbackBlocked([])).toBe(true);
  });
});
