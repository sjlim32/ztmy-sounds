import { extractCode } from "./share-code";

/**
 * 참전 기록 페이지의 화면 — 주소 해시로 정한다(뒤로 가기가 앞 화면으로 돌아가게).
 * home(숫자 요약 + 관리·보기 버튼) / manage(공연 체크·백업·불러오기) / view(목록 +
 * 이미지 만들기) / make(② 형식 선택) / make-square·make-receipt(③ 완성 이미지).
 */
export type Screen =
  "home" | "manage" | "view" | "make" | "make-square" | "make-receipt";

const SCREENS: readonly Screen[] = [
  "manage",
  "view",
  "make",
  "make-square",
  "make-receipt",
];

/**
 * 해시 → 화면과 공유 코드. 공유 링크(`#code=…`)와 확인 중인 관리 화면
 * (`#manage&code=…`)은 관리 화면으로 읽는다. 모르는 값은 첫 화면.
 */
export function parseScreenHash(hash: string): {
  screen: Screen;
  code: string | null;
} {
  const code = extractCode(hash);
  if (code) return { screen: "manage", code };
  const name = hash.replace(/^#/, "").split("&")[0];
  const screen = SCREENS.find((s) => s === name) ?? "home";
  return { screen, code: null };
}

/** 화면 → 해시. 첫 화면은 빈 해시, 공유 코드는 관리 화면에만 붙인다. */
export function screenHash(screen: Screen, code?: string | null): string {
  if (screen === "home") return "";
  if (screen === "manage" && code) return `#manage&code=${code}`;
  return `#${screen}`;
}

/**
 * 지금 기록으로 갈 수 없는 화면을 고친다 — 기록이 없으면 보기·이미지 화면은 첫
 * 화면으로, 들은 곡이 없으면 정사각형은 형식 선택으로. 저장값을 읽기 전(ready
 * false)엔 그대로 둔다(새로고침한 #view가 첫 화면으로 튕기지 않게).
 */
export function resolveScreen(
  screen: Screen,
  state: { ready: boolean; attendedCount: number; heardCount: number },
): Screen {
  if (!state.ready) return screen;
  if (state.attendedCount === 0 && screen !== "manage" && screen !== "home")
    return "home";
  if (screen === "make-square" && state.heardCount === 0) return "make";
  return screen;
}

/** 화면 이름의 사전 키(attendance.screens) */
export type ScreenLabelKey =
  "home" | "manage" | "view" | "make" | "makeSquare" | "makeReceipt";

const SCREEN_LABEL_KEY: Record<Screen, ScreenLabelKey> = {
  home: "home",
  manage: "manage",
  view: "view",
  make: "make",
  "make-square": "makeSquare",
  "make-receipt": "makeReceipt",
};

const SCREEN_PARENT: Partial<Record<Screen, Screen>> = {
  manage: "home",
  view: "home",
  make: "view",
  "make-square": "make",
  "make-receipt": "make",
};

/**
 * 첫 화면부터 지금 화면까지의 경로(위쪽 경로 줄) — 첫 화면은 경로 줄이 없어 빈 배열.
 * 이미지 화면은 보기 화면 아래에 둔다(보기 화면의 "이미지 만들기"로 들어가므로).
 * 이름은 화면이 사전 attendance.screens[labelKey]로 고른다.
 */
export function screenTrail(
  screen: Screen,
): { screen: Screen; labelKey: ScreenLabelKey }[] {
  if (screen === "home") return [];
  const trail: { screen: Screen; labelKey: ScreenLabelKey }[] = [];
  for (let at: Screen | undefined = screen; at; at = SCREEN_PARENT[at])
    trail.unshift({ screen: at, labelKey: SCREEN_LABEL_KEY[at] });
  return trail;
}
