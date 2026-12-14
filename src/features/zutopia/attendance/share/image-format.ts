/** 참전 기록 이미지 형식 — 정사각형(앨범 표지 격자) 또는 영수증. */
export type ImageFormat = "square" | "receipt";

export function imageFileName(format: ImageFormat): string {
  return format === "receipt"
    ? "ztmy-live-receipt.png"
    : "ztmy-live-attendance.png";
}

/**
 * 이 형식으로 이미지를 만들 수 있는지. 정사각형은 곡 격자라 들은 곡이 있어야 하고,
 * 영수증은 체크한 공연만 있으면 된다(세트리스트가 아직 없는 공연을 다녀온 직후에도).
 */
export function canMakeImage(
  format: ImageFormat,
  counts: { attendedCount: number; heardCount: number },
): boolean {
  return format === "receipt"
    ? counts.attendedCount > 0
    : counts.heardCount > 0;
}

/**
 * 완성 화면에 들어오자마자 만들지 — 정사각형은 바로 만들고(닉네임은 만든 뒤 바꿔 다시
 * 만들기), 영수증은 언어·닉네임(NAME 줄)을 먼저 고르고 "이미지 만들기"를 눌러 만든다.
 */
export function makesOnEnter(format: ImageFormat): boolean {
  return format !== "receipt";
}
