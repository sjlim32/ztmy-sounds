/**
 * 곡·앨범 DB(디스코그래피) 문구 — 한국어가 기준. 키를 더하면 ja.ts·en.ts에도 더한다.
 * 곡별 라이브 기록 요약(live-history)의 "N일 전"도 여기.
 */
export const songDbKo = {
  direction: { asc: "오름차순", desc: "내림차순" },
  directionAria: (label: string) => `순서: ${label} (누르면 바뀜)`,
  yearGroup: (year: string) => `${year}년`,
  unsorted: "미분류",
  noInfo: "정보 없음",
  others: "기타",
  albumTypeSection: { FULL: "정규 앨범", MINI: "미니 앨범", EP: "EP" },
  /** "정규 1집" — typeShort는 zutopia.albumTypeShort */
  albumOrdinal: (typeShort: string, number: number) =>
    `${typeShort} ${number}집`,
  songCount: (count: number) => `${count}곡`,
  albumCount: (count: number) => `${count}장`,
  unreleasedBadge: "미공개 곡",
  collabBadge: "협업",
  details: "상세 정보",
  detailsOf: (title: string) => `${title} 상세 정보`,
  showDetailsOf: (title: string) => `${title} 상세 정보 보기`,
  watchMv: "뮤직비디오 보기",
  toGuide: "응원 가이드 이동",
  newWindow: "(새 창)",
  songList: {
    groupBy: "그룹 기준",
    sort: {
      album: "앨범",
      year: "발매일",
      arranger: "편곡",
      director: "MV 감독",
      lastLive: "최근 공연일",
    },
    release: {
      label: "곡",
      group: "곡 범위 고르기",
      all: "전체",
      released: "발매곡",
      unreleased: "미공개곡",
    },
    mv: { label: "MV", only: "있는 곡만" },
    collab: { label: "협업", hide: "협업곡 빼기" },
    view: { label: "보기", lastLive: "마지막 라이브" },
    noMatch: "조건에 맞는 곡이 없습니다.",
    empty: "아직 등록된 곡이 없습니다.",
    toc: "목차",
    noLive: "라이브 기록 없음",
  },
  songDetail: {
    releaseDate: "발매일",
    collab: "협업",
    arranger: "편곡",
    mv: "M/V",
    albums: "수록 앨범",
    noAlbums: "수록된 앨범이 없습니다.",
    viewing: "보는 중",
    liveRecord: "라이브 기록",
    noLiveRecord: "라이브 기록이 없습니다.",
    totalCount: "총 횟수",
    times: (count: number) => `${count}회`,
    lastLive: "마지막 공연",
    sinceLast: "지난 기간",
    firstLive: "첫 공연",
    mvLink: "MV 링크로 보기 ↗",
    mvTitle: (title: string) => `${title} 뮤직비디오`,
  },
  albumList: {
    groupBy: "묶기",
    sort: { type: "타입", year: "발매일" },
    cover: "커버",
    covers: { regular: "통상반", "first-press": "초회반" },
    empty: "아직 등록된 앨범이 없습니다.",
  },
  albumDetail: {
    zoom: (alt: string) => `${alt} — 크게 보기`,
    prev: "이전 이미지",
    next: "다음 이미지",
    goTo: (alt: string) => `다음 이미지로 이동: ${alt}`,
    noSongs: "수록곡 정보가 없습니다.",
    imageSource: "이미지 출처 :",
    booklet: (title: string, index: number) => `${title} 북클릿 ${index}`,
  },
  /** 마지막 라이브 경과 — "오늘", "236일 전", "7년 7개월 전" */
  ago: {
    today: "오늘",
    days: (days: number) => `${days}일 전`,
    years: (years: number, months: number) =>
      months ? `${years}년 ${months}개월 전` : `${years}년 전`,
  },
};

export type SongDbDictionary = typeof songDbKo;
