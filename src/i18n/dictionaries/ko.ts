import { pagesKo } from "./pages/ko";
import { zutopiaKo } from "./zutopia/ko";
import { songDbKo } from "./song-db/ko";
import { livesKo } from "./lives/ko";
import { statsKo } from "./stats/ko";
import { timelineKo } from "./timeline/ko";
import { quizKo } from "./quiz/ko";
import { homeKo } from "./home/ko";
import { commonKo } from "./common/ko";
import { attendanceKo } from "./attendance/ko";

/**
 * 한국어 사전 — 다른 언어 사전(ja.ts·en.ts)의 기준 타입(Dictionary). 숫자·이름이 끼는
 * 문구는 함수로 둔다. 키를 더하면 ja·en에도 같이 더해야 타입 검사가 통과한다.
 */
export const ko = {
  common: commonKo,
  pages: pagesKo,
  zutopia: zutopiaKo,
  songDb: songDbKo,
  lives: livesKo,
  stats: statsKo,
  timeline: timelineKo,
  quiz: quizKo,
  home: homeKo,
  attendance: attendanceKo,
};
