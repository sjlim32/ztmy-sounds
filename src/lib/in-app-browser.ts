/**
 * 앱 안 브라우저(카카오톡·인스타그램 등) 감지 — 이런 브라우저의 localStorage는
 * Safari·Chrome과 따로라, 여기서 체크한 기록은 그 앱 안에만 남는다. 사용자에게
 * 알리고, 가능하면(카카오톡) 기본 브라우저로 여는 길을 준다.
 */
export type InAppBrowser =
  "kakaotalk" | "instagram" | "facebook" | "line" | "x";

/** 앱 종류 — 화면에 보이는 이름은 사전(attendance.notices.inAppNames). */
export function detectInAppBrowser(userAgent: string): InAppBrowser | null {
  if (/KAKAOTALK/i.test(userAgent)) return "kakaotalk";
  if (/Instagram/i.test(userAgent)) return "instagram";
  if (/FBAN|FBAV/.test(userAgent)) return "facebook";
  if (/\bLine\//.test(userAgent)) return "line";
  if (/Twitter/i.test(userAgent)) return "x";
  return null;
}

/** 기본 브라우저로 여는 주소(카카오톡만 지원). 없으면 null. */
export function openExternalUrl(app: InAppBrowser, url: string): string | null {
  return app === "kakaotalk"
    ? `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`
    : null;
}
