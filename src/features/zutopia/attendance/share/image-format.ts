/** 참전 기록 이미지 형식 — 정사각형(앨범 표지 격자) 또는 영수증. */
export type ImageFormat = "square" | "receipt";

/** 마지막에 고른 형식(브라우저 저장) */
export const IMAGE_FORMAT_KEY = "ztmy-sounds:attendance-image-format";

/** 저장값 → 형식. "receipt"만 영수증, 비었거나 모르는 값이면 정사각형(처음 기본값). */
export function parseImageFormat(value: string | null): ImageFormat {
  return value === "receipt" ? "receipt" : "square";
}

export function imageFileName(format: ImageFormat): string {
  return format === "receipt"
    ? "ztmy-live-receipt.png"
    : "ztmy-live-attendance.png";
}
