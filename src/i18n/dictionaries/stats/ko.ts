/**
 * 통계 페이지(/zutopia/stats) 문구 — 계산(stats/compute.ts)이 기록 제목·설명·칸 이름·
 * 값 꼴을 여기서 고른다. 한국어가 기준이고 일본어·영어는 같은 모양(StatsDictionary).
 * 기록 설명(detail)에 숫자가 들어가는 기록은 함수.
 */
const n = (value: number) => value.toLocaleString("ko-KR");

export const statsKo = {
  sections: {
    songs: "곡",
    setlists: "세트리스트",
    albums: "앨범",
    lives: "공연",
    places: "장소",
  },
  /** 값 꼴 */
  times: (count: number) => `${n(count)}회`,
  days: (count: number) => `${n(count)}일`,
  songs: (count: number) => `${count}곡`,
  spots: (count: number) => `${count}곳`,
  /** 이어 부른 두 곡의 투어·공연 수 */
  groups: (count: number) => `${count}곳`,
  tours: (count: number) => `${count}개`,
  /** 365일 이상일 때 덧붙이는 "약 3.4년" */
  aboutYears: (years: string) => `약 ${years}년`,
  year: (year: string) => `${year}년`,
  streak: (count: number) => `${count}회 연속`,
  position: (percent: number) => `${percent}% 지점`,
  pointDelta: (delta: number) => `${delta > 0 ? "+" : ""}${delta}%p`,
  coverage: (played: number, total: number) => `${played}/${total}곡`,
  none: "없음",
  /** 라이브 데뷔까지 — 발매 전·당일·뒤(table-sort가 정렬할 때 다시 읽는다) */
  debut: {
    before: (days: string) => `발매 ${days} 전`,
    sameDay: "발매 당일",
    after: (days: string) => `${days} 만`,
    isBefore: (text: string) => /전$/.test(text),
  },
  trend: {
    songPlays: "해마다 라이브 횟수",
    versions: "해마다 다른 버전",
    albumPlays: "해마다 수록곡 라이브 횟수",
    shows: "해마다 공연일",
    unit: "회",
  },
  /** 공연일이 아직 없는 투어가 있을 때 설명에 덧붙이는 안내 */
  emptyTourNote: (count: number) =>
    ` — 공연일이 아직 등록되지 않은 투어 ${count}개는 빠짐`,
  emptyTourBreakNote: (count: number) =>
    `(공연일이 아직 등록되지 않은 투어 ${count}개는 그 기간 내내 공연이 있던 것으로)`,
  summary: {
    units: "현장 공연일",
    setlists: "세트리스트 확보",
    setlistsNote: (known: number, all: number) => `${n(known)} / ${n(all)}회`,
    songs: "라이브로 부른 곡",
    songsNote: (total: number, percent: string) =>
      `발매곡 ${total}곡 중 ${percent}`,
    overseas: "해외 공연일",
    overseasNote: (countries: number) => `${countries}개 나라`,
    prefectures: "공연한 일본 도도부현",
    prefecturesNote: (total: number, all: boolean) =>
      all ? `전체 ${total}곳 모두` : `전체 ${total}곳 중`,
    notYet: "아직 미방문",
  },
  missing: {
    title: "세트리스트를 아직 모르는 공연",
    description: "곡 기록에서 빠지는 공연일",
    detail:
      "곡 기록에서 빠지는 공연일(최신 먼저) — 그날 세트리스트를 알면 제보해 주세요",
    columns: ["종류"],
  },
  selectedMissing: {
    title: "선택곡 제보가 필요한 공연",
    description: "투어 세트리스트는 있지만 그날 선택곡을 모르는 공연일",
    detail:
      "투어 세트리스트는 있지만 그날 선택곡을 몰라 곡 기록에서 빠지는 공연일(최신 먼저) — 그날 선택곡을 알면 제보해 주세요",
    columns: ["종류"],
  },
  /** 1위 카드 설명 줄 */
  note: {
    play: (eligible: number, played: number, rate: string) =>
      `발매 후 공연일 ${eligible}회 중 ${played}회 · 참가율 ${rate}`,
    neverPlayed: (eligible: number) =>
      `세트리스트를 아는 발매 후 공연일 ${eligible}회 중 0회`,
    shift: (
      recent: number,
      recentPlayed: number,
      before: number,
      beforePlayed: number,
    ) =>
      `최근 1년 공연일 ${recent}회 중 ${recentPlayed}회 · 그 전 ${before}회 중 ${beforePlayed}회`,
    skipped: (days: string, count: number) =>
      `${days} · 공연 ${n(count)}회 건너뜀`,
    last: (live: string) => `마지막 ${live}`,
    unknownSince: (count: number) =>
      `세트리스트를 모르는 공연 ${count}회는 빠짐`,
    slot: (
      pool: string,
      total: number,
      share: string,
      base: number,
      baseShare: string,
    ) =>
      `${pool} ${total}회 중 ${share} · 그중 부른 날 ${base}회 중 ${baseShare}`,
    poolOpening: "첫 곡을 아는 공연일",
    poolEncore: "앵콜이 있던 공연일",
    poolOrdered: "곡 순서를 아는 공연일",
    position: (count: number, position: string) =>
      `정규 셋리 ${n(count)}회 · 평균 위치 ${position}(첫 곡 0% · 막곡 100%)`,
    pair: (groups: number, song: string, base: number, share: string) =>
      `투어·공연 ${groups}곳 · 「${song}」 부른 날 ${base}회 중 ${share}`,
    tours: (eligible: number, on: number) =>
      `발매 후 투어 ${eligible}개 중 ${on}개`,
    oneTour: (eligible: number, tour: string, count: number) =>
      `발매 후 투어 ${eligible}개 중 ${tour}에서만 · ${n(count)}회`,
    album: (songs: number, played: number, total: number) =>
      `수록곡 ${songs}곡 중 ${played}곡 라이브 · 합계 ${n(total)}회`,
    albumRate: (songs: number, rate: string, total: number) =>
      `수록곡 ${songs}곡 평균 참가율 ${rate} · 합계 ${n(total)}회`,
    albumYear: (album: string, share: string) => `${album} · 그해 ${share}`,
    tourShows: (period: string, count: number) =>
      `${period} · ${n(count)}회 공연`,
    tourNoShows: (period: string) => `${period} · 공연일 미등록`,
    variety: (distinct: number, changed: number) =>
      `투어 전체 ${distinct}곡 중 공연일마다 바뀐 곡 ${changed}곡`,
    korea: (
      korea: number,
      inKorea: number,
      others: number,
      elsewhere: number,
    ) =>
      `내한 ${korea}회 중 ${inKorea}회 · 그 밖 ${others}회 중 ${elsewhere}회`,
  },
  /** 통계 화면(StatsView) */
  view: {
    all: "전체",
    sectionGroup: "통계 구역 고르기",
    count: (count: number) => `${count}개`,
    feedbackSetlist: "세트리스트 제보",
    reportSetlist: "세트리스트 제보하기",
    feedbackSelected: "선택곡 제보",
    reportSelected: "선택곡 제보하기",
    gapSetlist: "세트리스트를 모르는 공연",
    gapSelected: "선택곡 제보 필요",
    gapCount: (label: string, count: number) => `${label} ${count}회`,
    coLeaders: (count: number) => `공동 1위 ${count}`,
    empty: "아직 기록이 없어요.",
    openFull: "전체 순위 보기",
    openFullLabel: (title: string, count: number) =>
      `${title} 전체 순위 보기 (${count}개)`,
    noRanking: "순위 없음",
    trendTitle: (subject: string, label: string) => `1위 ${subject} · ${label}`,
    trendPoint: (year: string, value: number, unit: string) =>
      `${year}년 ${n(value)}${unit}`,
    loadFailed: "전체 순위를 불러오지 못했어요.",
    retry: "다시 시도",
    loading: "불러오는 중…",
    rank: "순위",
    name: "이름",
    searchLabel: (title: string) => `${title} 순위에서 찾기`,
    searchPlaceholder: "이름으로 찾기",
    sortGroup: "정렬 기준",
    found: (count: number) => `${count}줄 찾음`,
    notFound: "찾는 이름이 없어요.",
    ascending: "오름차순",
    descending: "내림차순",
  },
  /** 내 기록(MyStats) */
  mine: {
    prompt:
      "다녀온 공연을 체크하면 내가 들은 곡과 아직 못 들은 곡이 여기에 보여요.",
    check: "참전 기록 체크하기",
    title: "내 기록",
    edit: "참전 기록 고치기",
    loadFailed: "내 기록을 불러오지 못했어요.",
    attended: "다녀온 공연일",
    attendedValue: (count: number) => `${count}회`,
    unknownSome: (count: number) =>
      `${count}회는 세트리스트가 없거나 투어 공통 곡만 있어요`,
    unknownAll: "체크한 공연은 아직 세트리스트가 없거나 투어 공통 곡만 있어요",
    heard: "라이브로 들은 곡",
    heardTotal: (total: number) => `/ 발매곡 ${total}곡`,
    rare: "내가 들은 희귀곡",
    needKnown: "세트리스트를 아는 공연을 체크하면 보여요.",
    // 발매 후 참가율(없으면 생략) · 전체 라이브 횟수
    rarePlays: (percent: number | null, count: number) =>
      percent == null
        ? `전체 ${count}회`
        : `참가율 ${percent}% · 전체 ${count}회`,
    missed: "아직 못 들은 인기곡",
    missedNone: "많이 부르는 곡은 다 들었어요.",
    missedRate: (percent: number) => `참가율 ${percent}%`,
    missedMaybe: (count: number) =>
      `세트리스트를 모르는 ${count}회에서 들었을 수도 있어요`,
  },
  records: {
    "song-most-played": {
      title: "라이브에서 가장 많이 불린 곡",
      description: "부른 공연일 수",
      detail:
        "세트리스트가 있는 공연일 중 부른 횟수 · 참가율은 발매 후 그런 공연일 중 부른 비율",
      columns: ["횟수", "참가율", "확인된 첫 라이브", "마지막 라이브"],
    },
    "song-highest-rate": {
      title: "참가율이 가장 높은 곡",
      description: "발매 후 공연일 중 부른 비율(공연일이 적은 곡은 순위 보정)",
      detail:
        "발매 후 세트리스트가 있는 공연일 중 부른 비율 — 그런 공연일이 적은 곡은 순위를 조금 낮게 보정",
      columns: ["참가율", "횟수", "확인된 첫 라이브", "마지막 라이브"],
    },
    "song-least-played": {
      title: "라이브에서 가장 적게 불린 곡",
      description: "부른 횟수가 적은 순",
      detail:
        "발매 후 세트리스트가 있는 공연일이 있는 곡 중 횟수가 적은 순(같으면 발매 후 공연일이 많은 곡 먼저)",
      columns: ["횟수", "발매 후 공연일", "참가율", "마지막 라이브"],
    },
    "song-rising": {
      title: "최근 1년 사이 부쩍 늘어난 곡",
      description: "최근 1년 참가율이 오른 곡",
      detail: (min: number) =>
        `세트리스트를 아는 마지막 공연일까지 1년(최근 1년)의 참가율 − 그 전(발매 후) 참가율(양쪽 다 공연일 ${min}회 이상)`,
      columns: ["변화", "최근 1년", "그 전"],
    },
    "song-falling": {
      title: "최근 1년 사이 뜸해진 곡",
      description: "최근 1년 참가율이 내린 곡",
      detail: (min: number) =>
        `세트리스트를 아는 마지막 공연일까지 1년(최근 1년)의 참가율 − 그 전(발매 후) 참가율(양쪽 다 공연일 ${min}회 이상)`,
      columns: ["변화", "최근 1년", "그 전"],
    },
    "song-comeback": {
      title: "가장 오랜 공백 끝에 돌아온 곡",
      description: "다시 부르기까지 걸린 날",
      detail: "곡마다 연이어 부른 두 공연일 사이가 가장 길었던 때(일수)",
      columns: ["공백", "건너뛴 공연", "이전 라이브", "돌아온 공연"],
    },
    "song-comeback-shows": {
      title: "가장 많은 공연을 건너뛰고 돌아온 곡",
      description: "다시 부르기까지 건너뛴 공연",
      detail:
        "곡마다 연이어 부른 두 공연일 사이에 세트리스트가 있는 공연일이 가장 많았던 때",
      columns: ["건너뛴 공연", "공백", "이전 라이브", "돌아온 공연"],
    },
    "song-drought": {
      title: "지금 가장 오래 안 부른 곡",
      description: "마지막 라이브 뒤 지난 공연",
      detail:
        "마지막 라이브 뒤 이 곡을 불렀는지 아는 공연일 수(한 번도 안 부른 곡은 빠짐)",
      columns: ["지난 공연", "지난 날", "마지막 라이브"],
    },
    "song-streak": {
      title: "가장 오래 연속으로 불린 곡",
      description: "빠짐없이 이어 부른 공연일",
      detail: "연이은 공연일마다 빠짐없이 부른 최대 횟수",
      columns: ["연속", "시작", "끝"],
    },
    "song-fastest-debut": {
      title: "가장 빨리 라이브에 오른 곡",
      description: "발매일부터 첫 라이브까지",
      detail: "발매일부터 첫 라이브까지(발매 전에 먼저 부른 곡이 앞)",
      columns: ["첫 라이브까지", "발매일", "첫 라이브"],
    },
    "song-slowest-debut": {
      title: "라이브까지 가장 오래 걸린 곡",
      description: "발매일부터 첫 라이브까지",
      detail: "발매일부터 첫 라이브까지 가장 오래 걸린 순",
      columns: ["첫 라이브까지", "발매일", "첫 라이브"],
    },
    "song-opener": {
      title: "오프닝 단골 곡",
      description: "공연 첫 곡으로 부른 횟수",
      detail: (shows: number) =>
        `공연 첫 곡으로 가장 많이 부른 곡(첫 곡을 아는 공연일 ${shows}회 기준) · "부른 날 중"은 그 곡을 부른 공연일 중 첫 곡이었던 비율`,
      columns: ["첫 곡 횟수", "전체 중", "부른 날 중"],
    },
    "song-encore": {
      title: "앵콜 단골 곡",
      description: "앵콜로 부른 횟수",
      detail: (shows: number) =>
        `앵콜로 가장 많이 부른 곡(앵콜이 있던 공연일 ${shows}회 기준) · "부른 날 중"은 앵콜이 있던 날 가운데 그 곡을 부른 날 중 앵콜로 부른 비율`,
      columns: ["앵콜 횟수", "전체 중", "부른 날 중"],
    },
    "song-unreleased": {
      title: "라이브에서 가장 많이 부른 미공개곡",
      description: "아직 음원이 없는 곡",
      detail:
        "음원으로 아직 나오지 않은 곡을 부른 공연일 수(세트리스트가 있는 공연일 기준)",
      columns: ["횟수", "확인된 첫 라이브", "마지막 라이브"],
    },
    "setlist-closer": {
      title: "정규 셋리 막곡",
      description: "앵콜 전 정규 세트리스트의 마지막 곡",
      detail: (shows: number) =>
        `앵콜 전 정규 세트리스트의 마지막 곡(곡 순서를 아는 공연일 ${shows}회 — 앵콜이 없던 날도) · "부른 날 중"은 그 곡을 부른 날 가운데 막곡이었던 비율`,
      columns: ["막곡 횟수", "전체 중", "부른 날 중"],
    },
    "setlist-finale": {
      title: "앵콜 막곡",
      description: "앵콜의 마지막 곡",
      detail: (shows: number) =>
        `앵콜의 마지막 곡(앵콜이 있던 공연일 ${shows}회) · "부른 날 중"은 그 곡을 부른 날 가운데 앵콜 막곡이었던 비율`,
      columns: ["막곡 횟수", "전체 중", "부른 날 중"],
    },
    "setlist-early": {
      title: "공연 초반에 주로 부르는 곡",
      description: "정규 셋리에서 평균 위치가 앞인 곡",
      detail: (min: number) =>
        `정규 셋리(앵콜 전)에서 평균 위치가 앞인 곡(첫 곡 0% · 막곡 100%, 정규 셋리에서 ${min}회 이상)`,
      columns: ["평균 위치", "정규 셋리 횟수"],
    },
    "setlist-late": {
      title: "공연 후반에 주로 부르는 곡",
      description: "정규 셋리에서 평균 위치가 뒤인 곡",
      detail: (min: number) =>
        `정규 셋리(앵콜 전)에서 평균 위치가 뒤인 곡(첫 곡 0% · 막곡 100%, 정규 셋리에서 ${min}회 이상)`,
      columns: ["평균 위치", "정규 셋리 횟수"],
    },
    "setlist-pairs": {
      title: "가장 자주 이어 부른 두 곡",
      description: "여러 투어·공연에 걸쳐 바로 이어 부른 두 곡",
      detail:
        '정규 셋리·앵콜 안에서 각각 바로 이어 부른 투어·공연 수(투어는 하나로, 2곳 이상) · "앞 곡 부른 날 중"은 앞 곡을 부른 공연일 중 이어진 비율',
      columns: ["투어·공연", "공연일", "앞 곡 부른 날 중"],
    },
    "setlist-versions": {
      title: "다른 버전으로 가장 많이 부른 곡",
      description: "short·acoustic 등으로 부른 횟수",
      detail:
        "short·acoustic·jazz 등 원래와 다른 버전으로 부른 공연일 수(세트리스트 메모 기준)",
      columns: ["횟수", "버전"],
    },
    "setlist-covers": {
      title: "가장 많이 부른 커버곡",
      description: "다른 가수의 곡",
      detail: "다른 가수의 곡을 부른 공연일 수(제목이 같으면 하나로)",
      columns: ["횟수", "원곡 가수", "마지막 라이브"],
    },
    "setlist-tours": {
      title: "가장 많은 투어에 오른 곡",
      description: "투어 하나를 한 번으로",
      detail:
        "세트리스트가 있는 투어 중 그 곡을 한 번이라도 부른 투어 수(페스티벌·단독 공연 제외) — 비율은 발매 후 투어 중",
      columns: ["투어", "발매 후 투어 중", "처음 오른 투어"],
    },
    "setlist-one-tour": {
      title: "한 투어에서만 부른 곡",
      description: "발매 후 투어 여러 번 중 한 번만",
      detail:
        "발매 후 투어가 2개 이상인데 그중 한 투어에서만 부른 곡(페스티벌·단독 공연 제외) — 발매 후 투어가 많은 순",
      columns: ["오른 투어", "그 투어", "부른 횟수"],
    },
    "album-most-played": {
      title: "라이브에서 가장 많이 불린 앨범",
      description: "수록곡 라이브 횟수 합계",
      detail: "수록곡 라이브 횟수 합계(세트리스트가 있는 공연일 기준)",
      columns: ["합계", "라이브된 수록곡"],
    },
    "album-rate": {
      title: "수록곡이 가장 자주 불리는 앨범",
      description: "수록곡 평균 참가율",
      detail:
        "수록곡마다 발매 후 세트리스트가 있는 공연일 중 부른 비율의 평균(발매 후 공연일이 아직 없는 곡은 빠짐)",
      columns: ["평균 참가율", "라이브된 수록곡", "합계"],
    },
    "album-by-year": {
      title: "해마다 가장 많이 불린 앨범",
      description: "그해 수록곡을 가장 많이 부른 앨범",
      detail:
        "그해 세트리스트가 있는 공연일에 수록곡을 가장 많이 부른 앨범(최신 해 먼저) · 비중은 그해 앨범 수록곡 라이브 합계 중(여러 앨범에 실린 곡은 앨범마다 셈)",
      columns: ["앨범", "비중", "수록곡 라이브"],
    },
    "live-most-songs": {
      title: "가장 많은 곡을 부른 공연",
      description: "세트리스트 곡 수",
      detail: "세트리스트의 곡 수(같은 곡은 한 번, 어레인지는 원곡으로)",
      columns: ["곡 수", "종류"],
    },
    "live-most-debuts": {
      title: "라이브 첫 공개가 가장 많았던 공연",
      description: "그날 처음 부른 곡 수",
      detail: "그날 처음 라이브에서 부른 곡 수(미공개곡 포함)",
      columns: ["첫 공개", "곡"],
    },
    "live-longest-tour": {
      title: "가장 긴 투어",
      description: "첫 공연부터 마지막 공연까지",
      detail: "투어 첫날부터 마지막 날까지 기간(공연 횟수는 예정 포함)",
      columns: ["기간", "공연 횟수", "일정"],
    },
    "live-busiest-year": {
      title: "공연이 가장 많았던 해",
      description: "그해 공연일 수",
      detail: "그해 공연일 수",
      columns: ["공연", "종류별"],
    },
    "live-longest-break": {
      title: "가장 길었던 공연 공백",
      description: "연이은 두 공연일 사이",
      detail: "연이은 두 공연일 사이 간격",
      columns: ["공백", "이전 공연", "다음 공연"],
    },
    "live-tour-variety": {
      title: "공연일마다 곡이 가장 많이 바뀐 투어",
      description: "공연일마다 바뀐 곡 수",
      detail:
        "투어에서 부른 곡 중 세트리스트를 아는 공연일 모두에서 부르지는 않은 곡 수(확인된 공연일 2회 이상)",
      columns: ["바뀐 곡", "투어 전체 곡", "확인된 공연일"],
    },
    "live-festival": {
      title: "가장 많이 출연한 페스티벌",
      description: "같은 페스티벌 출연 횟수",
      detail: "연도 표기를 뗀 이름이 같은 페스티벌을 하나로",
      columns: ["출연", "회차"],
    },
    "place-korea-songs": {
      title: "내한 공연에서 유독 자주 부른 곡",
      description: "내한 참가율 − 그 밖 참가율",
      detail: (min: number) =>
        `발매 후 세트리스트를 아는 한국 공연일 중 부른 비율 − 그 밖 공연일 중 부른 비율(한국 공연일 ${min}회 이상인 곡)`,
      columns: ["차이", "내한", "그 밖"],
    },
    "place-city": {
      title: "가장 자주 공연한 도시",
      description: "공연일 수",
      detail: "공연일 기준(온라인 공연 제외)",
      columns: ["공연", "기간"],
    },
    "place-venue": {
      title: "가장 자주 선 공연장",
      description: "공연일 수",
      detail: "홀 번호 등 괄호 안 표기가 달라도 같은 공연장은 하나로",
      columns: ["공연", "도시", "기간"],
    },
    "place-overseas": {
      title: "해외 공연이 가장 많았던 나라",
      description: "일본 밖 공연일 수",
      detail: (total: number) => `일본 밖 공연일(해외 공연 총 ${total}회)`,
      columns: ["공연", "도시", "기간"],
    },
  },
};

export type StatsDictionary = typeof statsKo;
