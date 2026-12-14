import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { localizedHref, type Lang } from "@/i18n/locales";
import { statTitles } from "./compute";
import {
  hasSetlist,
  knowsSong,
  wilsonLowerBound,
  wilsonUpperBound,
} from "./has-setlist";
import type { StatSong } from "./types";

/**
 * 통계 페이지의 "내 기록" — 참전 기록(브라우저에 저장된 체크)과 통계를 잇는다.
 * 빌드 때 buildMyStatsData로 공연일별 곡·곡별 라이브 기록을 /zutopia/stats-me.json에
 * 싣고, 브라우저가 체크한 공연이 있을 때만 받아 summarizeMine으로 센다.
 */

export interface MyStatSong {
  id: string;
  name: string;
  /** 아래 작은 줄(한국어는 원제, 일본어는 영어, 영어는 원제 — statTitles) */
  sub: string | null;
  image: string | null;
  href: string;
  /** 전체 라이브 횟수(세트리스트가 있는 공연일) */
  played: number;
  /** 발매 후 세트리스트가 있는 공연일 중 부른 비율(0~1), 그런 공연일이 없으면 null */
  rate: number | null;
  /** 정렬용 — 표본이 적으면 낮게 보정한 참가율(통계의 참가율 순위와 같은 기준) */
  score: number;
  /** 희귀곡 정렬용 — 표본이 적으면 높게 보정한 참가율(낮을수록 확실히 드문 곡) */
  rarity: number;
}

export interface MyStatsData {
  /**
   * 현장 공연일 전부(세트리스트 없는 날은 songIds가 빈 배열). known false는 세트리스트를
   * 모르는 날(없거나 투어 공통 곡만) — 들은 곡엔 넣되 "못 들은 곡" 판단엔 쓰지 않는다.
   */
  units: { id: string; songIds: string[]; known: boolean }[];
  songs: MyStatSong[];
}

export function buildMyStatsData(
  input: {
    units: LiveUnit[];
    songs: StatSong[];
  },
  lang: Lang = "ko",
): MyStatsData {
  return {
    units: input.units.map((unit) => ({
      id: unit.id,
      songIds: unit.songIds,
      known: hasSetlist(unit),
    })),
    songs: input.songs.map((song) => {
      // 곡마다 불렀는지 아는 날로(통계 compute.ts buildSongStats와 같은 기준)
      const known = input.units.filter((unit) => knowsSong(unit, song.id));
      const eligible = known.filter((unit) => unit.date >= song.releaseDate);
      const played = known.filter((unit) => unit.songIds.includes(song.id));
      const sinceRelease = played.filter(
        (unit) => unit.date >= song.releaseDate,
      ).length;
      return {
        id: song.id,
        ...statTitles(song, lang),
        image: song.cover,
        href: localizedHref(`/zutopia/songs?song=${song.slug}`, lang),
        played: played.length,
        rate: eligible.length ? sinceRelease / eligible.length : null,
        score: wilsonLowerBound(sinceRelease, eligible.length),
        rarity: wilsonUpperBound(sinceRelease, eligible.length),
      };
    }),
  };
}

export interface MySummary {
  /** 체크한 공연일 중 지금 데이터에 있는 것 */
  attended: number;
  /** 그중 세트리스트를 아는 공연일 — 0이면 못 들은 곡을 말할 수 없다 */
  known: number;
  /** 라이브로 들은 곡 수 / 통계에 넣는 곡 수 */
  heard: number;
  total: number;
  /**
   * 들은 곡 중 발매 후 참가율(보정)이 가장 낮은 곡(희귀곡) — 전체 횟수로 고르면 매번
   * 부르는 신곡이 앞에 오므로, 발매 후 공연일 대비 드물게 부른 곡을 고른다.
   */
  rare: MyStatSong[];
  /**
   * 못 들은 곡 중 참가율(보정)이 가장 높은 곡 — 체크한 공연 중 세트리스트를 아는 날이
   * 하나도 없으면 빈 배열(그날 들었을 수도 있어서)
   */
  missed: MyStatSong[];
}

/** 카드에 보여 줄 곡 수 */
export const MY_LIST_COUNT = 5;

export function summarizeMine(
  data: MyStatsData,
  attended: ReadonlySet<string>,
  lang: Lang = "ko",
): MySummary {
  const mine = data.units.filter((unit) => attended.has(unit.id));
  const heardIds = new Set(mine.flatMap((unit) => unit.songIds));
  const heard = data.songs.filter((song) => heardIds.has(song.id));
  const missed = data.songs.filter(
    (song) => !heardIds.has(song.id) && song.rate != null && song.played > 0,
  );
  return {
    attended: mine.length,
    known: mine.filter((unit) => unit.known).length,
    heard: heard.length,
    total: data.songs.length,
    rare: [...heard]
      .sort(
        (a, b) =>
          a.rarity - b.rarity ||
          a.played - b.played ||
          a.name.localeCompare(b.name, lang),
      )
      .slice(0, MY_LIST_COUNT),
    missed: mine.some((unit) => unit.known)
      ? missed
          .sort((a, b) => b.score - a.score || b.played - a.played)
          .slice(0, MY_LIST_COUNT)
      : [],
  };
}
