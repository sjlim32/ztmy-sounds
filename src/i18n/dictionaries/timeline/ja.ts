import type { TimelineDictionary } from "./ko";

type Ymd = { year: number; month: number; day: number };

export const timelineJa: TimelineDictionary = {
  kind: { song: "曲のリリース", album: "アルバムのリリース", live: "ライブ" },
  kindCount: { song: "曲", album: "アルバム", live: "ライブ日程" },
  liveGroup: { concert: "ワンマン", festival: "フェス", event: "イベント" },
  zoom: { year: "年", month: "月", week: "週" },
  zoomGroup: "拡大段階",
  zoomHint: "Ctrl + ホイール",
  monthShort: (month: number) => `${month}月`,
  monthLabel: (year: number, month: number) => `${year}年${month}月`,
  weekLabel: (start: Ymd, end: Ymd) => {
    const tail =
      end.year !== start.year
        ? `${end.year}年${end.month}月${end.day}日`
        : end.month !== start.month
          ? `${end.month}月${end.day}日`
          : `${end.day}日`;
    return `${start.year}年${start.month}月${start.day}日 – ${tail}`;
  },
  upcoming: "予定",
  newSongs: (count: number) => `新曲${count}曲`,
  showCount: (count: number) => `${count}公演`,
  empty: "表示する予定がありません。",
  kindFilter: "種類フィルター",
  kindFilterLabel: "種類",
  attendedShows: (count: number) => `参戦したライブ ${count}回`,
  liveBreakdown: (lives: {
    total: number;
    concert: number;
    festival: number;
    event: number;
    upcoming: number;
  }) =>
    `公演 計${lives.total}回 · ワンマン ${lives.concert} · フェス ${lives.festival} · イベント ${lives.event}${lives.upcoming > 0 ? ` · 予定 ${lives.upcoming}回` : ""}`,
  zoomYear: "クリックでこの年を拡大",
  zoomMonth: "クリックでこの月を拡大",
  totalShows: "公演 計{n}回",
  moreNames: (count: number) => `ほか${count}件`,
  moreHidden: (count: number) => `ほか${count}件 · クリックで表示`,
  yearCounts: (songs: number, albums: number, shows: number) =>
    `曲 ${songs} · アルバム ${albums} · 公演 ${shows}回`,
  noEvents: "予定なし",
  scrollbar: "年表の時期を移動",
};
