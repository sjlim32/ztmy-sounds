import { Quattrocento } from "next/font/google";

// 투어·공연 상세 제목(DetailHeader)의 영문 글꼴. Quattrocento엔 한글·일본어가 없어서
// className(글꼴 이름이 고정된다) 대신 variable로 받아 TITLE_FONT_CLASS처럼 사이트 기본
// 글꼴(--font-sans)을 뒤에 이어 붙인다 — 영문은 Quattrocento, 한글·일본어는 LINE Seed.
// 루트 레이아웃이 아니라 쓰는 곳에서만 불러와 그 페이지의 CSS에만 들어가게 한다.
export const quattrocento = Quattrocento({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-quattrocento",
});

export const TITLE_FONT_CLASS = `${quattrocento.variable} font-[family-name:var(--font-quattrocento),var(--font-sans)] font-bold`;
