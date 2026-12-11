import type { QuizDictionary } from "./ko";

export const quizEn: QuizDictionary = {
  levels: {
    baby: "Zuto Baby",
    newbie: "Zuto Newbie",
    youth: "Zuto Youth",
    elder: "Zuto Elder",
  },
  levelOf: (level: number, total: number) => `Level ${level}/${total}`,
  soon: "Coming soon",
  start: "Start the test",
  practice: "Practice",
  test: "The real test",
  mock: "Mock exams",
  source: "Credits",
  mockRound: (round: number) => `No. ${round}`,
  mockForm: "(Google Form in Korean, opens in a new window)",
};
