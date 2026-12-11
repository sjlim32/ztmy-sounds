import type { TimelineDictionary } from "./ko";

type Ymd = { year: number; month: number; day: number };

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/** 달 약칭(Mar) — 범위 밖 숫자면 숫자 그대로. */
const short = (month: number) =>
  (MONTHS[month - 1] ?? String(month)).slice(0, 3);
const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const timelineEn: TimelineDictionary = {
  kind: { song: "Song releases", album: "Album releases", live: "Shows" },
  kindCount: { song: "Songs", album: "Albums", live: "Live runs" },
  liveGroup: { concert: "Concert", festival: "Festival", event: "Event" },
  zoom: { year: "Year", month: "Month", week: "Week" },
  zoomGroup: "Zoom level",
  zoomHint: "Ctrl + wheel",
  monthShort: (month: number) => short(month),
  monthLabel: (year: number, month: number) =>
    `${MONTHS[month - 1] ?? month} ${year}`,
  weekLabel: (start: Ymd, end: Ymd) => {
    if (end.year !== start.year)
      return `${short(start.month)} ${start.day}, ${start.year} – ${short(end.month)} ${end.day}, ${end.year}`;
    const tail =
      end.month !== start.month ? `${short(end.month)} ${end.day}` : end.day;
    return `${short(start.month)} ${start.day} – ${tail}, ${end.year}`;
  },
  upcoming: "Upcoming",
  newSongs: (count: number) => plural(count, "new song", "new songs"),
  showCount: (count: number) => plural(count, "show", "shows"),
  empty: "Nothing to show.",
  kindFilter: "Type filter",
  kindFilterLabel: "Type",
  attendedShows: (count: number) =>
    `${plural(count, "show", "shows")} I went to`,
  liveBreakdown: (lives: {
    total: number;
    concert: number;
    festival: number;
    event: number;
    upcoming: number;
  }) =>
    `${plural(lives.total, "show", "shows")} in total · concerts ${lives.concert} · festivals ${lives.festival} · events ${lives.event}${lives.upcoming > 0 ? ` · ${lives.upcoming} upcoming` : ""}`,
  zoomYear: "Click to zoom into this year",
  zoomMonth: "Click to zoom into this month",
  totalShows: "{n} shows",
  moreNames: (count: number) => `+${count} more`,
  moreHidden: (count: number) => `+${count} more · click to see`,
  yearCounts: (songs: number, albums: number, shows: number) =>
    `Songs ${songs} · Albums ${albums} · ${plural(shows, "show", "shows")}`,
  noEvents: "Nothing scheduled",
  scrollbar: "Move through the timeline",
};
