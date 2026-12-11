import { ARTIST } from "@/data/artist";

/**
 * 페이지 메타데이터(제목·설명)와 화면 읽기용 제목(h1) — 한국어가 기준. 키를 더하면
 * ja.ts·en.ts에도 더한다.
 */
export const pagesKo = {
  hub: { h1: `즛토피아 — ${ARTIST.name.jp} 기록 저장소` },
  songs: {
    title: "디스코그래피·곡",
    description: "계속 한밤중이면 좋을텐데의 발매 음원 현황입니다.",
    h1: "즛토피아 곡 목록",
  },
  albums: {
    title: "디스코그래피·앨범",
    description: "계속 한밤중이면 좋을텐데의 발매 앨범 현황입니다.",
    h1: "즛토피아 앨범 목록",
  },
  timeline: {
    title: "활동 연혁",
    description:
      "즛토마요의 곡 발매, 앨범 발매, 공연을 실제 시간 간격대로 한 줄 연혁으로 보여줍니다.",
    h1: "활동 연혁",
  },
  stats: {
    title: "통계",
    description:
      "즛토마요 라이브에서 가장 많이 불린 곡, 가장 긴 투어, 가장 자주 선 공연장 등 곡·앨범·공연·장소별 기록을 모았습니다.",
    h1: "통계",
  },
  quiz: {
    title: "퀴즈",
    description:
      "즛토마요 퀴즈 — 난이도별 연습, 실전 테스트, 즛토마요 마이너 갤러리 모의고사 모음.",
    h1: "즛토마요 퀴즈",
  },
  lives: {
    label: "공연",
    description: "지난 공연 목록 및 세트리스트 정보",
    h1: (label: string) => `즛토피아 ${label} 목록`,
    empty: "아직 등록된 항목이 없습니다.",
    tourDescription: (title: string) =>
      `${ARTIST.name.kr} ${title} 투어 일정·세트리스트 아카이브.`,
    liveDescription: (title: string) =>
      `${ARTIST.name.kr} ${title} 세트리스트·공연 정보 아카이브.`,
  },
};

export type PagesDictionary = typeof pagesKo;
