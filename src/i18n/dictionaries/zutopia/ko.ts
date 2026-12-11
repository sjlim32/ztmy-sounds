/**
 * 즛토피아 공용 문구(허브 카드·공연 종류·필터·통합 검색) — 한국어가 기준. 키를 더하면
 * ja.ts·en.ts에도 더한다.
 */
export const zutopiaKo = {
  /** 공연 종류(목록 필터·카드 태그·통계) */
  entryType: { tour: "투어", festival: "페스티벌", concert: "콘서트" },
  /** 앨범 종류 짧은 이름(허브 카드·곡 DB) */
  albumTypeShort: { FULL: "정규", MINI: "미니", EP: "EP" },
  /** 허브 카드 요약 "투어 13 · 공연 42" */
  summary: {
    items: (count: number) => `${count}개 항목`,
    tours: (count: number) => `투어 ${count}`,
    lives: (count: number) => `공연 ${count}`,
  },
  hub: {
    archive: "아카이브",
    playground: "플레이그라운드",
    discography: "디스코그래피",
    songCount: (count: number) => `${count}곡`,
    timeline: "활동 연혁",
    timelineMeta: (from: number, to: number, years: number) =>
      `${from}–${to} · ${years}년간의 기록`,
    stats: "통계",
    statsMeta: "라이브에서 가장 많이 부른 곡 등 (스포 주의!)",
    bluray: "블루레이",
    collabo: "콜라보",
    attendance: "라이브 참전 기록",
    attendanceMeta: (count: number) =>
      `${count}회 중 몇 번이나 참여했고, 어떤 곡을 들었을까?`,
    quiz: "퀴즈",
    quizMeta: (count: number) => `연습 · 실전 · 모의고사 ${count}회`,
    quizStats: "퀴즈 통계",
    comingSoon: "준비 중",
    newWindow: "(새 창에서 열림)",
  },
  filter: {
    button: "필터",
    reset: "필터 초기화",
    group: "필터",
    display: "정렬과 보기 방식",
    sort: "정렬",
    rowLabel: (label: string) => `${label} 필터`,
  },
  search: {
    placeholder: "곡·별명·앨범·공연 이름으로 검색",
    fieldLabel: "곡·앨범·공연 검색",
    clear: "검색어 지우기",
    resultsLabel: "곡·앨범·공연 검색 결과",
    noResults: (query: string) => `「${query}」 검색 결과가 없어요.`,
    resultCount: (query: string, count: number) =>
      `「${query}」 검색 결과 ${count}개`,
    songs: "곡",
    albums: "앨범",
    lives: "공연",
    /** 「초침을 깨물다」, 여러 곡이면 「초침을 깨물다」 외 2곡 */
    songList: (first: string, rest: number) =>
      rest > 0 ? `「${first}」 외 ${rest}곡` : `「${first}」`,
    includedIn: (songs: string) => `${songs} 수록`,
    inSetlist: (songs: string) => `${songs} 세트리스트`,
    loadError: "검색 데이터를 불러오지 못했어요.",
    retry: "다시 시도",
    hint: "곡을 찾으면 그 곡이 실린 앨범과 부른 공연도 함께 나와요.",
    loading: "불러오는 중…",
  },
};

export type ZutopiaDictionary = typeof zutopiaKo;
