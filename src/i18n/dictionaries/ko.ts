import { ARTIST } from "@/data/artist";
import { COPYRIGHT_NOTICE } from "@/lib/seo";
import { pagesKo } from "./pages/ko";
import { zutopiaKo } from "./zutopia/ko";
import { songDbKo } from "./song-db/ko";
import { livesKo } from "./lives/ko";
import { statsKo } from "./stats/ko";
import { timelineKo } from "./timeline/ko";
import { quizKo } from "./quiz/ko";
import { homeKo } from "./home/ko";

/**
 * 한국어 사전 — 다른 언어 사전(ja.ts·en.ts)의 기준 타입(Dictionary). 숫자·이름이 끼는
 * 문구는 함수로 둔다. 키를 더하면 ja·en에도 같이 더해야 타입 검사가 통과한다.
 */
export const ko = {
  common: {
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
  },
  pages: pagesKo,
  zutopia: zutopiaKo,
  songDb: songDbKo,
  lives: livesKo,
  stats: statsKo,
  timeline: timelineKo,
  quiz: quizKo,
  home: homeKo,
  attendance: {
    meta: {
      title: "라이브 참전 기록",
      description:
        "다녀온 즛토마요 공연을 체크하면 라이브로 들은 곡과 횟수, 아직 못 들은 곡을 보여줍니다.",
    },
    trailLabel: "참전 기록 경로",
    screens: {
      home: "참전 기록",
      manage: "참전 이력 관리",
      view: "참전 이력 보기",
      make: "이미지 만들기",
      makeSquare: "정사각형 카드",
      makeReceipt: "영수증",
    },
    stats: {
      label: "참전 기록 요약",
      attended: "참전",
      attendedValue: (count: number) => `${count}회`,
      heardRate: "성불률",
    },
    home: {
      manageNote: "공연 체크 · 백업 · 불러오기",
      viewNote: "들은 곡 · 성불 대기 · 이미지 만들기",
      backupBefore: "참전 기록은 이 브라우저에만 유지됩니다. ",
      backupLink: "백업",
      backupAfter: "을 생활화 해주세요.",
    },
    view: { manage: "관리", makeImage: "이미지 만들기" },
    manage: {
      check: "공연 체크",
      changed: "체크가 바뀌었어요 · 이미지 다시 만들기 →",
      panelLabel: "백업 · 공유 · 불러오기",
    },
    notices: {
      inApp: (app: string) =>
        `${app} 안에서 열린 페이지예요. 여기서 체크한 기록은 ${app} 안에만 남아요.`,
      openDefault: "기본 브라우저로 열기",
      openHint:
        "오른쪽 위 메뉴의 “다른 브라우저로 열기”로 Safari·Chrome에서 여는 걸 권해요.",
      undo: "되돌리기",
      inAppNames: {
        kakaotalk: "카카오톡",
        instagram: "인스타그램",
        facebook: "페이스북",
        line: "라인",
        x: "X(트위터)",
      },
    },
    picker: {
      title: "공연 체크",
      subtitle: (checked: number, heard: number) =>
        `${checked}개 체크 · 성불 ${heard}곡`,
      intro:
        "다녀온 공연일을 체크하면 라이브로 들은 곡과 아직 못 들은 곡을 표시해요.",
      storageNote: "체크 내역은 이 브라우저에만 저장돼요.",
      importPrompt: "다른 기기에서 쓰던 기록이 있나요? 불러오기",
      checkedCount: (count: number) => `${count}개 체크`,
      yearUnits: (count: number) => `공연일 ${count}`,
      done: "완료",
      groupAll: (days: number) => `이 묶음 전부 (${days}일)`,
      setlistPending: "세트리스트 준비 중",
      pickNeeded: "선택곡 제보 필요",
    },
    result: {
      empty:
        "아직 체크한 공연이 없어요. 다녀온 공연일을 체크하면 라이브로 들은 곡(성불)과 아직 못 들은 곡(성불 대기)을 모아 보여 줘요.",
      emptyCta: "공연 체크하기",
      heard: "성불",
      heardNote: "라이브로 들은 곡 · 많이 들은 순",
      unheard: "성불 대기",
      unheardNote: "아직 못 들은 곡 · 발매일 순",
      tabsLabel: "목록 고르기",
      lastLive: "노래별 마지막 라이브",
      liveTotal: (count: number) => `전체 라이브 ${count}회`,
      noLive: "라이브 기록 없음",
      heardInLabel: (title: string) => `${title} 들은 공연`,
      heardIn: (count: number) => `들은 공연 ${count}회 · 최신 순`,
    },
    share: {
      copyFailed: "복사하지 못했어요. 직접 선택해서 복사해 주세요.",
      shareTitle: "ZUTOMAYO 라이브 참전 기록",
      linkCopied: "공유 링크를 복사했어요.",
      invalid: "참전 기록 코드나 백업 파일 형식이 아니에요.",
      sources: {
        link: "공유 링크",
        file: "백업 파일",
        pasted: "붙여넣은 코드",
      },
      replaced: (source: string) => `${source} 기록으로 바꿨어요.`,
      merged: (source: string) => `${source} 기록을 내 기록에 더했어요.`,
      importLabel: "참전 기록 불러오기",
      noMatch: (source: string) =>
        `${source}에 지금 공연 목록과 맞는 기록이 없어요. 페이지를 새로고침해 최신 공연 목록을 받은 뒤 다시 시도해 보세요.`,
      received: (days: number) => `받은 참전 기록 — 공연일 ${days}일.`,
      askMerge: "내 기록에 어떻게 넣을까요?",
      askLoad: "내 기록으로 불러올까요?",
      replace: "이 기록으로 바꾸기",
      load: "이 기록 불러오기",
      merge: "내 기록에 더하기",
      exportTitle: "내 기록 보내기 · 백업",
      codeLabel: "참전 기록 코드",
      codeCopied: "코드를 복사했어요.",
      copyCode: "코드 복사",
      shareLink: "공유 링크 보내기",
      saveBackup: "백업 파일 저장",
      importTitle: "받은 기록 · 다른 기기 기록 불러오기",
      placeholder: "코드(ZT1…)나 공유 링크 붙여넣기",
      inputLabel: "코드나 공유 링크",
      importButton: "불러오기",
      dropZone: "백업 파일(.json)을 여기로 끌어다 놓거나 눌러서 선택",
    },
    image: {
      title: (nickname: string) =>
        `${nickname ? `${nickname}의` : "나의"} ZUTOMAYO 라이브 참전 기록`,
      attended: "참전",
      heard: "성불",
      restFrom: (rank: number, count: number) => `${rank}위부터 · ${count}곡`,
      times: (count: number) => `${count}회`,
      choose: "어떤 이미지로 만들까요?",
      make: "이미지 만들기",
      squareNeedsSongs: "세트리스트가 아직 없어 정사각형은 만들 수 없어요.",
      viewSite: "홈페이지에서 보기 →",
      receiptLang: "영수증 언어",
      nickname: "닉네임",
      nicknamePlaceholder: "나의",
      nicknameReceiptNote: "닉네임은 NAME 줄에 들어가요(비우면 생략)",
      titlePreview: (title: string) => `제목: ${title}`,
      making: "이미지 만드는 중…",
      remake: "다시 만들기",
      failed: "이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요.",
      receiptAlt: "참전 기록 영수증 이미지",
      squareAlt: "참전 기록 이미지",
      saveHintShare:
        "사진 앱에 넣으려면 공유 → “이미지 저장”을 누르거나, 이미지를 길게 눌러 저장하세요.",
      saveHintNoShare:
        "인앱 브라우저나 일부 환경에서는 저장이 제한될 수 있어요. 이미지를 길게 눌러 사진에 저장하세요.",
      copied: "복사됨!",
      actions: { share: "공유", download: "저장", copy: "복사" },
      shareText: (url: string) =>
        `나의 ZUTOMAYO 라이브 참전 기록 #ずとまよ #즛토마요\n${url}`,
    },
    /** 회차 이름이 없는 공연의 회차(데이터의 "N회차") */
    showNumber: (show: number) => `${show}회차`,
    /** 일요일부터 */
  },
};
