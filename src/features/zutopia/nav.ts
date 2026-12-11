import type { CommonDictionary } from "@/i18n/dictionaries";

/**
 * 즛토피아 하위 구역(곡·앨범·공연·참전·연혁·통계·퀴즈) 사이를 오가는 헤더 내비게이션
 * 항목(ZutopiaHeaderNav). 헤더는 클라이언트 컴포넌트라 서버 데이터를 불러오는
 * registry.ts를 쓰지 못해서 여기 따로 둔다 — registry.ts의 ZUTOPIA_CATEGORIES에
 * 카테고리를 더하면 여기에도 같이 더하고, 카테고리가 아닌 페이지(참전·연혁·통계·퀴즈)는
 * 여기에만 더한다. 이름은 사전 common.zutopiaNav.
 */
export interface ZutopiaNavItem {
  href: string;
  key: Exclude<keyof CommonDictionary["zutopiaNav"], "label">;
  /** 이 경로들로 시작하는 주소에서 이 항목을 고른 상태로 보인다. */
  paths: readonly string[];
}

export const ZUTOPIA_NAV_ITEMS: readonly ZutopiaNavItem[] = [
  { href: "/zutopia/songs", key: "songs", paths: ["/zutopia/songs"] },
  { href: "/zutopia/albums", key: "albums", paths: ["/zutopia/albums"] },
  { href: "/zutopia/lives", key: "lives", paths: ["/zutopia/lives"] },
  {
    href: "/zutopia/attendance",
    key: "attendance",
    paths: ["/zutopia/attendance"],
  },
  { href: "/zutopia/timeline", key: "timeline", paths: ["/zutopia/timeline"] },
  { href: "/zutopia/stats", key: "stats", paths: ["/zutopia/stats"] },
  { href: "/zutopia/quiz", key: "quiz", paths: ["/zutopia/quiz"] },
];
