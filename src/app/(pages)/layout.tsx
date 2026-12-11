import type { Metadata, Viewport } from "next";
import { ARTIST } from "@/data/artist";
import {
  SITE_URL,
  SITE_NAME,
  SITE_BRAND,
  SITE_DESCRIPTION,
  FEED_ALTERNATE_TYPES,
  BASE_OPEN_GRAPH,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo";
import { SITE_VIEWPORT, SiteShell } from "../site-shell";

export const viewport: Viewport = SITE_VIEWPORT;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    SITE_BRAND,
    ARTIST.name.jp,
    ARTIST.name.kr,
    ARTIST.name.en,
    "내한",
    "JPOP",
    "제이팝",
    "응원 가이드",
    "CALL GUIDE",
    // 화면에선 "응원 가이드"로 통일했지만, 이 표현으로 검색하는 사람을 위해 키워드엔 남긴다.
    "콜 가이드",
    "떼창",
    "응원법",
    "콘서트 응원",
    "공연 정보",
    "샤모지",
    "아카네",
    "ACAね",
    "즛토마요",
  ],
  // url은 넣지 않는다 — 하위 페이지가 openGraph를 따로 안 넣으면 이 값을 그대로 물려받아
  // 목록 페이지 공유가 첫 화면 주소로 묶인다. 없으면 공유 서비스가 실제 주소를 쓴다.
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    ...BASE_OPEN_GRAPH,
    images: [{ ...DEFAULT_OG_IMAGE, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  alternates: { types: FEED_ALTERNATE_TYPES },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "cNG2sZPOuRCDcSsSeizR7F3cCUGuEdzmRXN8l_g3v4c",
    other: {
      "naver-site-verification": ["fed7514db835b61bd6b783f7b12ef0df9e720ab0"],
    },
  },
};

/** 한국어(접두어 없는 주소) 루트 레이아웃 — 셸은 일본어·영어와 같이 쓴다(site-shell.tsx). */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return <SiteShell lang="ko">{children}</SiteShell>;
}
