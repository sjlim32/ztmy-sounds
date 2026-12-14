import { ARTIST } from "@/data/artist";
import type { CommonDictionary } from "./ko";

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const commonEn: CommonDictionary = {
  /** 요일 짧은 이름(일요일부터) */
  weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  longDate: (y: number, m: number, d: number) =>
    `${EN_MONTHS[m - 1]} ${d}, ${y}`,
  dateRange: (from: string, to: string) => `${from} – ${to}`,
  monthDayWeekday: (m: number, d: number, weekday: string) =>
    `${weekday}, ${EN_MONTHS[m - 1]} ${d}`,
  monthDay: (m: number, d: number) => `${EN_MONTHS[m - 1]} ${d}`,
  withYear: (y: number, monthDay: string) => `${monthDay}, ${y}`,
  withWeekday: (text: string, weekday: string) => `${weekday}, ${text}`,
  periodSameYear: (y: number, from: string, to: string) =>
    `${from} – ${to}, ${y}`,
  siteName: `${ARTIST.name.en} FAN PAGE`,
  siteDescription: `An unofficial fan page for ${ARTIST.name.en} (${ARTIST.name.jp}): live attendance log, song database, live archive and more.`,
  zutopiaTitle: "ZUTOPIA",
  zutopiaDescription: "An archive for ZUTOMAYO fans.",
  home: "Home",
  toTop: "Back to top",
  close: "Close",
  pages: {
    guide: "Cheer Guide",
    slam: "Slam Guide",
    info: "Live Info",
    zutopia: "ZUTOPIA",
    credits: "Credits",
  },
  back: {
    zutopia: "Back to ZUTOPIA",
    lives: "Back to lives",
    guide: "Back to cheer guide songs",
    slam: "Back to slam guide songs",
    fallback: "Back",
  },
  zutopiaNav: {
    label: "ZUTOPIA",
    songs: "Songs",
    albums: "Albums",
    lives: "Lives",
    attendance: "My Lives",
    timeline: "Timeline",
    stats: "Stats",
    quiz: "Quiz",
  },
  search: { button: "Search", label: "Search the site" },
  install: {
    title: "Add to Home Screen",
    iosBefore: "Tap the",
    iosAfter: "share button at the bottom of Safari, then “Add to Home Screen”",
    android: (siteName: string) => `Open ${siteName} quickly, like an app`,
    add: "Add",
  },
  menu: "Menu",
  lang: { label: "Language" },
  footer: {
    unofficial: "Unofficial fan page",
    credits: "Credits",
    feedback: "Feedback",
    copyright: `This is an unofficial fan page. Unless otherwise noted, the copyright of all videos and images belongs to the original artist. © 2026 ${ARTIST.name.jp}`,
    officialLinks: "Official artist links",
    /** 공식 계정 구분(OfficialLinks) */
    accounts: { main: "main", staff: "staff", mart: "mart" },
  },
  installApp: "Install app",
  share: { button: "Share", copied: "Link copied" },
  image: {
    zoom: "View image larger",
    prev: "Previous image",
    next: "Next image",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    goTo: (alt: string) => `Go to next image: ${alt}`,
  },
  backShort: "Back",
};
