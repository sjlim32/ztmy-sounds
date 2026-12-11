import { diffDays } from "@/lib/ymd";
import { getDictionary } from "@/i18n/dictionaries";
import { localizedHref, type Lang } from "@/i18n/locales";
import { unitDetail, unitTitle } from "@/features/zutopia/attendance/localize";
import type { LiveHistory, LiveUnit } from "./types";

export interface LiveRef {
  /** 공연 이름(ko 한국어 제목, ja 원제, en 영어 제목 — 없으면 원제) */
  title: string;
  /** 도시 + (이틀 이상 공연이면) DAY N — 예: "서울 DAY 1". 도시가 없으면 null. */
  detail: string | null;
  /** "YYYY-MM-DD" */
  date: string;
  href: string | null;
}

/** 디스코그래피 곡 행·상세 패널에 보여줄 곡별 라이브 기록 요약. */
export interface SongLiveSummary {
  count: number;
  last: LiveRef;
  first: LiveRef;
}

/**
 * 화면에 나오는 곡 id마다 라이브 기록 요약. 어레인지 버전 곡은 원곡 기록을
 * 그대로 받는다(집계가 원곡 기준이라). 기록 없는 곡은 키가 없다.
 */
export function toSongLiveSummaries(
  songIds: string[],
  history: LiveHistory,
  originalOf: Record<string, string>,
  lang: Lang = "ko",
): Record<string, SongLiveSummary> {
  const unitsById = new Map(history.units.map((unit) => [unit.id, unit]));
  const summaries: Record<string, SongLiveSummary> = {};
  const toRef = (unit: LiveUnit): LiveRef => ({
    title: unitTitle(unit, lang),
    detail: unitDetail(unit, lang) || null,
    date: unit.date,
    href: unit.href ? localizedHref(unit.href, lang) : null,
  });
  for (const songId of songIds) {
    const stat = history.statsBySongId[originalOf[songId] ?? songId];
    const last = stat ? unitsById.get(stat.lastUnitId) : undefined;
    const first = stat ? unitsById.get(stat.firstUnitId) : undefined;
    if (!stat || !last || !first) continue;
    summaries[songId] = {
      count: stat.count,
      last: toRef(last),
      first: toRef(first),
    };
  }
  return summaries;
}

/** "236일 전", 오늘(이후)이면 "오늘". 두 값 모두 "YYYY-MM-DD". */
export function formatDaysAgo(
  date: string,
  today: string,
  lang: Lang = "ko",
): string {
  const ago = getDictionary(lang).songDb.ago;
  const days = diffDays(date, today);
  return days <= 0 ? ago.today : ago.days(days);
}

/** 마지막 라이브가 얼마나 지났는지 — 곡 목록 마지막 라이브 줄의 태그 색 단계. */
export type LiveRecency = "recent" | "year" | "old";

/** 이 일수 이내면 "recent"(요즘 부르는 곡) */
export const RECENT_LIVE_DAYS = 90;

export function liveRecency(date: string, today: string): LiveRecency {
  const days = diffDays(date, today);
  if (days <= RECENT_LIVE_DAYS) return "recent";
  return days <= 365 ? "year" : "old";
}

/**
 * 곡 목록 마지막 라이브 줄의 경과 표기 — 1년 안이면 "54일 전", 넘으면 달력으로 센
 * "7년 7개월 전"(큰 일수 "2793일 전"은 읽기 어렵다). 오늘이면 "오늘".
 */
export function formatLiveAgo(
  date: string,
  today: string,
  lang: Lang = "ko",
): string {
  const ago = getDictionary(lang).songDb.ago;
  const days = diffDays(date, today);
  if (days <= 0) return ago.today;
  if (days < 365) return ago.days(days);
  const [y1, m1, d1] = date.slice(0, 10).split("-").map(Number);
  const [y2, m2, d2] = today.slice(0, 10).split("-").map(Number);
  const months = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return ago.years(years, rest);
}
