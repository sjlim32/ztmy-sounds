import { pagesJa } from "./pages/ja";
import { zutopiaJa } from "./zutopia/ja";
import { songDbJa } from "./song-db/ja";
import { livesJa } from "./lives/ja";
import { statsJa } from "./stats/ja";
import { timelineJa } from "./timeline/ja";
import { quizJa } from "./quiz/ja";
import { homeJa } from "./home/ja";
import { commonJa } from "./common/ja";
import { attendanceJa } from "./attendance/ja";
import type { Dictionary } from "./index";

/** 日本語 사전 — 키는 ko.ts와 같다. */
export const ja: Dictionary = {
  common: commonJa,
  pages: pagesJa,
  zutopia: zutopiaJa,
  songDb: songDbJa,
  lives: livesJa,
  stats: statsJa,
  timeline: timelineJa,
  quiz: quizJa,
  home: homeJa,
  attendance: attendanceJa,
};
