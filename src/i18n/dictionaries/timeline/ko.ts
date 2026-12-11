/**
 * 활동 연혁(/zutopia/timeline) 문구 — 한국어가 기준. 키를 더하면 ja.ts·en.ts에도 더한다.
 * 날짜 묶음 이름(달·주)과 공연 묶음(단콘·페스티벌·이벤트)도 여기.
 */
type Ymd = { year: number; month: number; day: number };

export const timelineKo = {
  kind: { song: "곡 발매", album: "앨범 발매", live: "공연" },
  /** 해 요약 카드의 종류별 수 — 공연은 일정 하나당 1이라 "공연 일정" */
  kindCount: { song: "곡", album: "앨범", live: "공연 일정" },
  liveGroup: { concert: "단콘", festival: "페스티벌", event: "이벤트" },
  zoom: { year: "연", month: "월", week: "주" },
  zoomGroup: "확대 단계",
  zoomHint: "Ctrl + 휠",
  monthShort: (month: number) => `${month}월`,
  monthLabel: (year: number, month: number) => `${year}년 ${month}월`,
  /** 주(월~일) — "2026년 3월 16일 – 22일", 달·해가 바뀌면 그만큼 더 적는다. */
  weekLabel: (start: Ymd, end: Ymd) => {
    const tail =
      end.year !== start.year
        ? `${end.year}년 ${end.month}월 ${end.day}일`
        : end.month !== start.month
          ? `${end.month}월 ${end.day}일`
          : `${end.day}일`;
    return `${start.year}년 ${start.month}월 ${start.day}일 – ${tail}`;
  },
  upcoming: "예정",
  newSongs: (count: number) => `신곡 ${count}곡`,
  showCount: (count: number) => `${count}회`,
  empty: "표시할 일정이 없어요.",
  kindFilter: "종류 필터",
  kindFilterLabel: "종류",
  attendedShows: (count: number) => `내가 간 공연 ${count}회`,
  liveBreakdown: (lives: {
    total: number;
    concert: number;
    festival: number;
    event: number;
    upcoming: number;
  }) =>
    `총 공연 ${lives.total}회 · 단콘 ${lives.concert} · 페스티벌 ${lives.festival} · 이벤트 ${lives.event}${lives.upcoming > 0 ? ` · 예정 ${lives.upcoming}회` : ""}`,
  zoomYear: "눌러서 이 해 확대",
  zoomMonth: "눌러서 이 달 확대",
  /** 해 요약 카드 맨 위 — {n} 자리의 숫자만 강조색으로 */
  totalShows: "총 공연 {n}회",
  moreNames: (count: number) => `외 ${count}개`,
  moreHidden: (count: number) => `외 ${count}개 · 눌러서 보기`,
  yearCounts: (songs: number, albums: number, shows: number) =>
    `곡 ${songs} · 앨범 ${albums} · 공연 ${shows}회`,
  noEvents: "일정 없음",
  scrollbar: "연혁 시기 옮기기",
};

export type TimelineDictionary = typeof timelineKo;
