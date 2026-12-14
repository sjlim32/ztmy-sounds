/** 영수증 색 — 흰 종이(라이트) 또는 어두운 종이(다크). 첫째가 기본. */
export const RECEIPT_THEMES = ["light", "dark"] as const;
export type ReceiptTheme = (typeof RECEIPT_THEMES)[number];

export interface ReceiptPalette {
  paper: string;
  /** 본문 글자·점선·바코드 */
  ink: string;
  /** 강조(날짜·숫자·도장·즛토마요 문자) */
  purple: string;
  /** 보조 글자 */
  gray: string;
  /** 위쪽 즛토마요 로고(public 아래 주소) — 다크는 종이 위에서 보이게 연보라 */
  logo: string;
}

const PALETTES: Record<ReceiptTheme, ReceiptPalette> = {
  light: {
    paper: "#ffffff",
    ink: "#1d1b22",
    purple: "#6f2add",
    gray: "#8a8794",
    logo: "/assets/logo/zutomayo-logo-jp-purple.svg",
  },
  dark: {
    paper: "#17141f",
    ink: "#ecebf1",
    purple: "#b98cff",
    gray: "#9a96a6",
    logo: "/assets/logo/zutomayo-logo-jp-lavender.svg",
  },
};

export function receiptPalette(theme: ReceiptTheme): ReceiptPalette {
  return PALETTES[theme];
}
