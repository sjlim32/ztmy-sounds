import { localizedHref, type Lang } from "@/i18n/locales";

/**
 * 통계 페이지(/zutopia/stats)의 기록 — 빌드 때 서버(data.ts)가 compute.ts로
 * 다 계산해서, 화면(StatsView)에는 글자로 정리된 줄만 내려준다.
 */

/**
 * 순위표 한 칸 — 글자 그대로, 또는 공연 칸(날짜 + 공연 이름: 화면에선 날짜를 위
 * 작은 줄에, 이름을 아래 줄에 나눠 둔다. href가 있으면 이름이 공연 상세 링크).
 */
export type StatCell =
  string | { date: string; label: string; href?: string | null };

/** 순위표 한 줄. cells는 기록의 columns와 같은 순서(첫 칸이 대표 값). */
export interface StatRow {
  key: string;
  /** 동점이면 같은 순위 — 정렬된 순서대로 앞줄과 score가 같으면 같은 순위. */
  rank: number;
  name: string;
  /** 이름 아래 작은 줄(한글 제목, 날짜·도시 등) */
  sub?: string | null;
  image?: string | null;
  href?: string | null;
  cells: StatCell[];
  /** 카드 1위 자리에서 대표 값 아래 덧붙이는 설명 */
  note?: string | null;
}

/** 1위 카드의 연도별 미니 막대 — 1위 하나에만 붙인다(빌드 때 계산). */
export interface StatTrend {
  /** 그래프 이름("해마다 라이브 횟수") */
  label: string;
  /** 값 뒤에 붙는 단위("회") */
  unit: string;
  points: { label: string; value: number }[];
  /** 강조할 막대(공연이 가장 많았던 해의 1위 연도 등) */
  highlight?: string;
}

export interface StatRecord {
  id: string;
  title: string;
  /** 카드 제목 아래 짧은 한 줄(무엇을 쟀는지) */
  description: string;
  /** 자세한 세는 기준 — 전체 순위 옆 창의 부제로만(카드엔 없다) */
  detail?: string;
  /** 순위·이름 다음 칸들의 이름(첫 칸이 대표 값) */
  columns: string[];
  rows: StatRow[];
  /** 전체 줄 수 — 페이지엔 앞 몇 줄만 싣고(previewSections) 전체는 stats.json에서 받는다. */
  total: number;
  /** 공동 1위 수(1이면 단독) — 미리보기 줄만으로는 셀 수 없어 따로 둔다. */
  leaderCount: number;
  /** 1위의 연도별 흐름(있는 기록만) */
  trend?: StatTrend | null;
  /**
   * false면 카드 2~5위에 1위 대비 막대를 두지 않는다 — 값이 크기가 아닌 기록(평균
   * 위치, 순위를 보정값으로 매긴 참가율 등). 없으면 값이 숫자일 때 둔다.
   */
  bars?: false;
}

export interface StatSection {
  id: "songs" | "setlists" | "albums" | "lives" | "places";
  title: string;
  records: StatRecord[];
}

/** 통계 맨 위 요약 줄의 타일 하나 */
export interface StatSummaryItem {
  id: "units" | "setlists" | "songs" | "overseas" | "prefectures";
  /** 세트리스트를 모르는 공연·선택곡 제보 필요 목록 링크를 이 칸 아래에 둔다 */
  gapLinks?: true;
  label: string;
  value: string;
  /** 값 아래 작은 줄 */
  note: string | null;
  /** 칸 아래 이름 목록(아직 미방문 도도부현) — 이름마다 따로 강조해 보여 준다 */
  list?: { label: string; items: string[] };
  /** 0~1 — 있으면 타일 아래 얇은 막대로(세트리스트 확보율) */
  ratio?: number;
}

/** 전체 순위표 파일 — 페이지 언어판(/ja/zutopia/stats.json 등). */
export function statsJsonPath(lang: Lang): string {
  return localizedHref("/zutopia/stats.json", lang);
}

/** "내 기록"용 파일 — 페이지 언어판(/ja/zutopia/stats-me.json 등). */
export function statsMeJsonPath(lang: Lang): string {
  return localizedHref("/zutopia/stats-me.json", lang);
}

/** 세트리스트가 아직 없는 공연 목록의 기록 id — stats.json에도 이 키로 싣는다. */
export const MISSING_SETLIST_RECORD_ID = "data-missing-setlist";
/** 투어 세트리스트는 있지만 그날 선택곡을 모르는 공연 목록의 기록 id */
export const MISSING_SELECTED_RECORD_ID = "data-missing-selected";

/**
 * 통계 맨 위 요약 — 타일들과, 세트리스트가 아직 없는 공연(missing)·선택곡을 모르는
 * 공연(selectedMissing, 투어 공통 곡만 있는 날) 목록(옆 창으로 연다).
 */
export interface StatSummary {
  items: StatSummaryItem[];
  missing: StatRecord;
  selectedMissing: StatRecord;
}

/** 통계에 쓰는 곡 — 원곡·발매곡만(페이지에서 거른다). */
export interface StatSong {
  id: string;
  slug: string;
  title: string;
  titleKo: string;
  /** 영어 제목 — 영어 페이지 이름, 일본어 페이지 아래 줄(없으면 원제) */
  titleEn?: string;
  /** "YYYY-MM-DD" */
  releaseDate: string;
  cover: string | null;
}

export interface StatAlbum {
  id: string;
  slug: string;
  title: string;
  titleKo: string;
  titleEn?: string;
  cover: string | null;
  /** 수록곡(원곡 id, StatSong에 있는 곡만, 중복 없음) */
  songIds: string[];
}

export interface StatTour {
  id: string;
  slug: string;
  title: string;
  titleKo: string;
  titleEn?: string;
  startDate: string;
  endDate: string | null;
  poster: string | null;
}
