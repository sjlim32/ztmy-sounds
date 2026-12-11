import { ARTIST } from "@/data/artist";

/** 메인(/) 문구 — 한국어가 기준. 키를 더하면 ja.ts·en.ts에도 더한다. */
export const homeKo = {
  /** 로고 아래 한 줄 소개 */
  tagline: "계속 한밤중이면 좋을텐데 팬페이지",
  /** h1 안 화면 읽기용 — 로고에 없는 아티스트명을 검색 키워드로 */
  heading: ` — ${ARTIST.name.jp}(${ARTIST.name.kr}) 비공식 팬페이지`,
  /** 메인 메뉴 — 가이드·슬램·공연 정보는 한국어 페이지로 간다 */
  nav: {
    guide: "응원 가이드",
    slam: "슬램 가이드",
    info: "공연 정보",
    zutopia: "즛토피아",
  },
  /** 카운트다운 — home은 내한(한국 공연), away는 원정(일본 공연) */
  countdown: {
    sinceLast: { home: "마지막 내한으로부터", away: "마지막 원정으로부터" },
    waitNext: {
      home: "다음 내한을 기다려주세요",
      away: "다음 원정을 기다려주세요",
    },
    started: "공연이 시작되었습니다!",
    until: "공연까지",
    /** "44일 03:12:30"의 날 단위 */
    days: "일",
  },
  /** 투어 공연 중 장소 보조 줄 "히로시마 · 전국 23개 도시" */
  nationwide: (desc: string) => `전국 ${desc}`,
  practice: {
    label: "바로 연습하기",
    continue: "이어서 연습하기",
    continueEmpty: "곡을 열면 여기서 바로 이어서 연습할 수 있어요",
    essential: "필수 숙지 곡",
    continueChip: "이어서",
    essentialChip: "필수 숙지",
  },
  quickPanel: {
    title: "공연 안내",
    todayBadge: "오늘 공연",
    timetableToday: "오늘 공연 시간표",
    timetableNext: "다음 공연 시간표",
    tickets: "티켓 접수 일정",
    goods: "굿즈 판매 일정",
    tableToggle: (open: boolean) => `투어 일정표 ${open ? "접기" : "보기"}`,
    tourSchedule: "투어 일정",
    /** 일본어·영어 창의 공식 투어 페이지 링크 */
    officialTour: "공식 투어 페이지",
    notes: ["※ 개장은 개연 1시간 전 기준입니다.", "※ 미취학 아동 입장 불가"],
    /** 시간표 줄 종류 칩 */
    kind: { matsuri: "축제", gather: "집합", concert: "공연" },
    /** 시간표 줄 이름(ScheduleItem.key) */
    items: { open: "개장", start: "개연" },
    nowBadge: "지금",
    nextBadge: "다음",
    todayRow: "오늘",
    nextRow: "다음 공연",
    // 버튼 두 줄 요약(lib/quick-panel-summary.ts)
    /** "1/15(금) 히로시마" */
    showWhen: (date: string, pref?: string) =>
      pref ? `${date} ${pref}` : date,
    startsAt: (time: string) => `${time} 개연`,
    started: (time: string, item: string) => `공연 시작 · ${time} ${item}`,
    nextShowOn: (when: string) => `다음 공연 ${when}`,
    lastShow: "투어 마지막 공연",
    now: (item: string) => `지금 ${item}`,
    next: (time: string, item: string) => `다음 ${time} ${item}`,
    tomorrow: "내일 공연",
    dDay: (days: number) => `다음 공연 D-${days}`,
    nextShow: "다음 공연",
    milestones: {
      applyStart: { title: "티켓 접수 시작", today: "티켓 접수 오늘 시작" },
      applyEnd: { title: "티켓 접수 마감", today: "티켓 접수 오늘 마감" },
      paymentStart: { title: "당락 발표", today: "오늘 당락 발표" },
      paymentEnd: { title: "입금 마감", today: "입금 오늘 마감" },
      goodsStart: { title: "굿즈 판매 시작", today: "굿즈 판매 오늘 시작" },
      goodsEnd: { title: "굿즈 주문 마감", today: "굿즈 주문 오늘 마감" },
    },
    more: (count: number) => `외 ${count}건`,
    until: (at: string) => `${at}까지`,
  },
};

export type HomeDictionary = typeof homeKo;
