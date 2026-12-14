import { pagesEn } from "./pages/en";
import { zutopiaEn } from "./zutopia/en";
import { songDbEn } from "./song-db/en";
import { livesEn } from "./lives/en";
import { statsEn } from "./stats/en";
import { timelineEn } from "./timeline/en";
import { quizEn } from "./quiz/en";
import { homeEn } from "./home/en";
import { commonEn } from "./common/en";
import { attendanceEn } from "./attendance/en";
import type { Dictionary } from "./index";

/** English 사전 — 키는 ko.ts와 같다. */
export const en: Dictionary = {
  common: commonEn,
  pages: pagesEn,
  zutopia: zutopiaEn,
  songDb: songDbEn,
  lives: livesEn,
  stats: statsEn,
  timeline: timelineEn,
  quiz: quizEn,
  home: homeEn,
  attendance: attendanceEn,
};
