/** 퀴즈(/zutopia/quiz) 문구 — 한국어가 기준. 키를 더하면 ja.ts·en.ts에도 더한다. */
export const quizKo = {
  /** 연습하기 난이도 이름(쉬운 것부터) — 키는 quiz/data.ts QUIZ_LEVELS의 id */
  levels: {
    baby: "즛응애",
    newbie: "즛뉴비",
    youth: "즛청년",
    elder: "즛할배",
  },
  levelOf: (level: number, total: number) => `난이도 ${level}/${total}`,
  soon: "준비 중",
  start: "테스트 시작",
  practice: "연습하기",
  test: "실전 테스트",
  mock: "모의고사",
  source: "출처",
  mockRound: (round: number) => `제${round}회`,
  /** 모의고사는 한국어 구글폼 — 화면 읽기용 덧붙임 */
  mockForm: "(구글폼, 새 창에서 열림)",
};

export type QuizDictionary = typeof quizKo;
