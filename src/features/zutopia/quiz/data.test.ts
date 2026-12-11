import { describe, expect, test } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import { quizLevels } from "./data";

describe("퀴즈 난이도", () => {
  test("quiz-level-names-by-lang", () => {
    expect(quizLevels("ko").map((level) => level.label)).toEqual([
      "즛응애",
      "즛뉴비",
      "즛청년",
      "즛할배",
    ]);
    const en = getDictionary("en").quiz.levels;
    expect(quizLevels("en")[0]).toEqual({ id: "baby", label: en.baby });
    expect(quizLevels("ja").map((level) => level.id)).toEqual([
      "baby",
      "newbie",
      "youth",
      "elder",
    ]);
  });
});
