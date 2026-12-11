// "한 번째"가 아니라 "첫 번째"처럼 서수 관형사가 불규칙이라 표로 둔다.
const KOREAN_ORDINAL = [
  "",
  "첫",
  "두",
  "세",
  "네",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
  "열",
];

/**
 * 공연 목록·상세(투어·공연) 문구 — 한국어가 기준. 키를 더하면 ja.ts·en.ts에도 더한다.
 */
export const livesKo = {
  /** 온라인 공연의 지역·장소 표기 */
  online: "온라인 라이브",
  /** 내한 공연 — 몇 번째인지 모르면(0) "내한 공연" */
  visit: (ordinal: number) => {
    const word = KOREAN_ORDINAL[ordinal];
    return word ? `${word} 번째 내한` : "내한 공연";
  },
  koreaTag: "내한",
  canceled: "공연 취소",
  canceledShort: "취소",
  list: {
    groupBy: "묶기",
    group: { year: "연도별", format: "형식별" },
    view: "보기",
    viewGroup: "보기 방식",
    card: "카드로 보기",
    list: "리스트로 보기",
    format: "형식",
    year: "연도",
    all: "전체",
    yearGroup: (year: string) => `${year}년`,
    others: "기타",
    online: "온라인",
    exclude: "제외",
    count: (count: number) => `${count}개`,
    noMatch: "조건에 맞는 항목이 없습니다.",
    onlineTag: "온라인",
  },
  detail: {
    info: "공연 정보",
    links: "링크",
    date: "날짜",
    venue: "장소",
    region: "지역",
    official: "공식",
    period: "기간",
    shows: "공연",
    showCount: (count: number) => `${count}회`,
    iconAlt: (title: string) => `${title} 아이콘 이미지`,
    extraAlt: (title: string, index: number) => `${title} 추가 이미지 ${index}`,
    posterAlt: (title: string) => `${title} 포스터`,
    posterZoom: (alt: string) => `${alt} 포스터 크게 보기`,
    spotify: "Spotify에서 세트리스트 듣기",
    youtubeMusic: "YouTube Music에서 세트리스트 듣기",
    appleMusic: "Apple Music에서 세트리스트 듣기",
    x: "X에서 공연 게시물 보기",
  },
  setlist: {
    common: "공통 세트리스트",
    live: "공연 세트리스트",
    tour: "투어 세트리스트",
    songCount: (count: number) => `${count}곡`,
    originalArtist: (artist: string) => `원곡 ${artist}`,
    unreleased: "미공개",
    medley: "메들리",
    cover: "[커버송]",
    firstReveal: "[첫 공개]",
    selected: "선택곡",
    special: "특별 편성 ",
    toGuide: "응원 가이드 이동",
    periodPicker: "세트리스트 시기 고르기",
    /** 판 순번 이름 — 두 판 전반기·후반기, 세 판 전·중·후반기, 그 밖엔 "N기" */
    periodName: (index: number, count: number) =>
      count === 2
        ? ["전반기", "후반기"][index]
        : count === 3
          ? ["전반기", "중반기", "후반기"][index]
          : `${index + 1}기`,
    comingSoon: "세트리스트가 곧 업데이트됩니다.",
  },
  diff: {
    added: "추가",
    removed: "제거",
    moved: "순서 변경",
    missing: "빠짐",
    /** "전반기 13번 → 후반기 17번" */
    move: (earlier: string, from: number, later: string, to: number) =>
      `${earlier} ${from}번 → ${later} ${to}번`,
    /** "후반기부터" */
    since: (later: string) => `${later}부터`,
  },
  tour: {
    compare: "세트리스트 비교하기",
    compareTitle: "세트리스트 비교",
    same: "같은 세트리스트입니다.",
    schedule: "공연 일정",
    scheduleSoon: "세부 공연 일정이 곧 업데이트됩니다.",
    commonShort: "공통 셋리",
    perShow: "공연별",
    medleyCount: (count: number) => `메들리 ${count}곡`,
    openTime: (time: string) => `개장 ${time}`,
    startTime: (time: string) => `시작 ${time}`,
    city: "도시",
    venue: "공연장",
    cities: (count: number) => `${count}개 도시`,
  },
};

export type LivesDictionary = typeof livesKo;
