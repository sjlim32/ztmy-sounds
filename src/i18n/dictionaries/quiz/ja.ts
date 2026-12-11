import type { QuizDictionary } from "./ko";

export const quizJa: QuizDictionary = {
  levels: {
    baby: "ずとベビー",
    newbie: "ずと新人",
    youth: "ずと青年",
    elder: "ずと長老",
  },
  levelOf: (level: number, total: number) => `難易度 ${level}/${total}`,
  soon: "準備中",
  start: "テスト開始",
  practice: "練習",
  test: "本番テスト",
  mock: "模擬試験",
  source: "出典",
  mockRound: (round: number) => `第${round}回`,
  mockForm: "(Googleフォーム・韓国語、新しいウィンドウで開きます)",
};
