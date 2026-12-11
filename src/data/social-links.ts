import type { SocialPlatform } from "@/lib/social-platform";

export type SocialLink = {
  name: string;
  url: string;
  platform: SocialPlatform;
};

export const SOCIAL_LINKS: SocialLink[] = [
  { name: "OFFICIAL WEB", url: "https://zutomayo.net", platform: "web" },
  {
    name: "YOUTUBE",
    url: "https://www.youtube.com/channel/UCv6P5nsS9rP4tDtFlqLU_QQ",
    platform: "youtube",
  },
  {
    name: "INSTAGRAM",
    url: "https://www.instagram.com/zutomayo",
    platform: "instagram",
  },
  { name: "X", url: "https://x.com/zutomayo", platform: "x" },
  {
    name: "SPOTIFY",
    url: "https://open.spotify.com/artist/38WbKH6oKAZskBhqDFA8Uj?si=FaQ7gjMSQHyhYYjvebzajg",
    platform: "spotify",
  },
];

export type OfficialIconLink = {
  /** 서비스 이름(언어 무관) */
  name: string;
  /** 같은 서비스의 계정 구분 — 화면 이름은 사전 common.footer.account로 붙인다. mart는 고유명이라 그대로. */
  account?: "main" | "staff" | "mart";
  url: string;
  /** 그대로 쓰는 아이콘 이미지(높이 48px 원본, 화면엔 24px로 표시) */
  icon: { src: string; width: number; height: number };
};

/**
 * 푸터의 공식 링크 줄(components/OfficialLinks) — zutomayocalendar.net 푸터와 같은
 * 구성·아이콘 이미지(유튜브, X 메인·스태프, 인스타그램 메인·스태프·mart).
 * 위 SOCIAL_LINKS는 검색엔진용 구조화 데이터(sameAs)에도 쓰여서 따로 둔다.
 */
export const OFFICIAL_ICON_LINKS: OfficialIconLink[] = [
  {
    name: "YouTube",
    url: "https://www.youtube.com/channel/UCv6P5nsS9rP4tDtFlqLU_QQ",
    icon: { src: "/assets/footer/youtube.png", width: 47, height: 48 },
  },
  {
    name: "X",
    account: "main",
    url: "https://x.com/zutomayo",
    icon: { src: "/assets/footer/x-main.png", width: 59, height: 48 },
  },
  {
    name: "X",
    account: "staff",
    url: "https://x.com/zutomayo_staff",
    icon: { src: "/assets/footer/x-staff.png", width: 59, height: 48 },
  },
  {
    name: "Instagram",
    account: "main",
    url: "https://www.instagram.com/zutomayo/",
    icon: { src: "/assets/footer/instagram-main.png", width: 59, height: 48 },
  },
  {
    name: "Instagram",
    account: "staff",
    url: "https://www.instagram.com/zutomayo_staff/",
    icon: { src: "/assets/footer/instagram-staff.png", width: 59, height: 48 },
  },
  {
    name: "Instagram",
    account: "mart",
    url: "https://www.instagram.com/zutomayo_mart/",
    icon: { src: "/assets/footer/instagram-mart.png", width: 59, height: 48 },
  },
];
