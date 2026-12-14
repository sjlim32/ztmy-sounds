import { ARTIST } from "@/data/artist";
import { COPYRIGHT_NOTICE } from "@/lib/seo";

export const commonKo = {
  /** 요일 짧은 이름(일요일부터) */
  weekdays: ["일", "월", "화", "수", "목", "금", "토"],
  /** 긴 날짜 "2026년 9월 5일" */
  longDate: (y: number, m: number, d: number) => `${y}년 ${m}월 ${d}일`,
  /** 날짜 범위 "A ~ B" */
  dateRange: (from: string, to: string) => `${from} ~ ${to}`,
  /** 짧은 날짜와 요일 "1/15(금)" */
  monthDayWeekday: (m: number, d: number, weekday: string) =>
    `${m}/${d}(${weekday})`,
  /** 월·일 "4월 21일" */
  monthDay: (m: number, d: number) => `${m}월 ${d}일`,
  /** 연도 붙인 월·일 "2023년 4월 21일" */
  withYear: (y: number, monthDay: string) => `${y}년 ${monthDay}`,
  /** 요일 붙인 날짜 "4월 21일 (금)" */
  withWeekday: (text: string, weekday: string) => `${text} (${weekday})`,
  /** 같은 해 기간 "2023년 4월 20일 ~ 5월 31일" */
  periodSameYear: (y: number, from: string, to: string) =>
    `${y}년 ${from} ~ ${to}`,
  siteName: `${ARTIST.name.kr} FAN PAGE`,
  siteDescription: `일본 밴드 ${ARTIST.name.jp}(${ARTIST.name.en})의 비공식 팬페이지입니다. 공식 응원도구인 샤모지를 활용한 응원 가이드, 음원 DB·공연 아카이브 등 다양한 정보를 제공합니다.`,
  zutopiaTitle: "즛토피아",
  zutopiaDescription: "즛토마요 팬을 위한 아카이브입니다.",
  home: "메인으로",
  toTop: "맨 위로",
  close: "닫기",
  pages: {
    guide: "응원 가이드",
    slam: "슬램 가이드",
    info: "공연 정보",
    zutopia: "ZUTOPIA",
    credits: "출처",
  },
  back: {
    zutopia: "ZUTOPIA로 돌아가기",
    lives: "공연 목록으로 돌아가기",
    guide: "응원 가이드 곡 목록으로 돌아가기",
    slam: "슬램 가이드 곡 목록으로 돌아가기",
    fallback: "이전 단계로 돌아가기",
  },
  zutopiaNav: {
    label: "즛토피아",
    songs: "곡",
    albums: "앨범",
    lives: "공연",
    attendance: "참전",
    timeline: "연혁",
    stats: "통계",
    quiz: "퀴즈",
  },
  search: { button: "검색", label: "통합 검색" },
  install: {
    title: "홈 화면에 추가하기",
    iosBefore: "Safari 하단의",
    iosAfter: "공유 버튼을 누른 뒤 “홈 화면에 추가”를 선택하세요",
    android: (siteName: string) =>
      `${siteName}을 앱처럼 빠르게 열어볼 수 있어요`,
    add: "추가",
  },
  menu: "메뉴",
  lang: { label: "언어" },
  /** 메인 바닥글 — copyright는 운영자가 정한 문구 그대로(lib/seo.ts) */
  footer: {
    unofficial: "비공식 팬 페이지",
    credits: "출처",
    feedback: "건의",
    copyright: COPYRIGHT_NOTICE,
    officialLinks: "아티스트 공식 링크",
    /** 공식 계정 구분(OfficialLinks) */
    accounts: { main: "메인", staff: "스태프", mart: "mart" },
  },
  installApp: "앱 설치",
  share: { button: "공유하기", copied: "링크가 복사되었습니다" },
  /** 이미지 확대 보기(앨범·공연 포스터 등) */
  image: {
    zoom: "이미지 확대 보기",
    prev: "이전 이미지",
    next: "다음 이미지",
    zoomIn: "확대",
    zoomOut: "축소",
    goTo: (alt: string) => `다음 이미지로 이동: ${alt}`,
  },
  backShort: "뒤로가기",
};

export type CommonDictionary = typeof commonKo;
