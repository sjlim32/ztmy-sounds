import { formatLongDate } from "@/i18n/format";
import { cache } from "react";
import { createBuildTimeSupabaseClient } from "@/lib/supabase/build-time-client";
import { getGuideHref } from "@/features/zutopia/guide-link";
import type { Json } from "@/lib/supabase/database.types";
import type { ZutopiaEntry, ZutopiaEntryType } from "@/features/zutopia/types";
import { parseVisitOrdinal } from "@/features/zutopia/lives/visit";
import { parseSongMetadata } from "@/features/zutopia/song-db/song-metadata";
import {
  displayVenue,
  extractKoreanCity,
  isOnlineLive,
  splitRegion,
} from "@/features/zutopia/lives/region";
import { computeLastModified } from "@/features/zutopia/lives/last-modified";
import { tourDateFilter } from "@/features/zutopia/lives/tour-dates";
import {
  splitTourDateByDay,
  splitTourDateByShow,
} from "@/features/zutopia/lives/live-days";
import {
  isCoverNote,
  parseSetlistNote,
} from "@/features/zutopia/lives/setlist-note";
import { parseMedleySongIds } from "@/features/zutopia/lives/medley";
import {
  shiftedTrackNumbers,
  shiftTourRows,
} from "@/features/zutopia/lives/track-shift";
import {
  versionEndsOn,
  versionForDate,
  versionsForDays,
  type TourVersion,
} from "@/features/zutopia/lives/tour-versions";
import { diffDays } from "@/lib/ymd";
import { getSongsWithAlbums } from "@/features/zutopia/song-db/data";
import { getSongCoverSrc } from "@/features/zutopia/song-db/song-album-grouping";
import type {
  Live,
  LiveDetail,
  LiveMedleySong,
  LiveSetlistEntry,
  TourDateEntry,
  TourDetail,
  TourSetlistVersion,
} from "./types";

/**
 * live_date는 timestamptz라 PostgREST가 "2026-09-06T00:00:00+00:00" 같은
 * 전체 타임스탬프 문자열로 내려준다 — 날짜 부분만 쓰면 되므로 "T" 앞부분만
 * 잘라 파싱한다. 이 파싱 없이 그대로 split("-")하면 시간대 오프셋 부분이
 * day 자리에 섞여 NaN이 될 수 있다(실제로 한 번 발생한 버그). 순수 날짜
 * 문자열("2026-09-06")도 그대로 지원한다.
 */
export function formatLiveDate(isoDate: string): string {
  return formatLongDate(isoDate, "ko");
}

/**
 * 목록 카드는 공연(페스티벌) 전체 기간(start_date~end_date)을 보여준다 —
 * live_date(줏토마요가 실제로 서는 날짜)는 상세 페이지 전용이다. 같은
 * 날이거나 end_date가 없으면(단일 일자 공연) 범위 없이 하루만 보여준다.
 */
function formatLiveDateRange(
  startDate: string,
  endDate: string | null,
): string {
  const start = formatLiveDate(startDate);
  if (!endDate || endDate === startDate) return start;
  return `${start} ~ ${formatLiveDate(endDate)}`;
}

function splitDateParts(isoDate: string): [string, string, string] {
  const [year, month, day] = isoDate.split("T")[0].split("-");
  return [year, month, day];
}

/**
 * 목록 카드 전용 날짜 표시 — "2026.09.12", 범위면 "2026.09.12 – 09.21"
 * (해가 같으면 끝 날짜는 월.일만, 해를 넘기면 "2025.12.28 – 2026.01.02").
 * "– 21"처럼 일만 남기면 끝 날짜가 몇 월인지 한 번 더 읽어야 해서 월은 항상
 * 붙인다. 상세 페이지 티켓의 한글 표기(formatLiveDate)와는 별개다.
 */
function formatEntryDateRange(
  startDate: string,
  endDate: string | null,
): string {
  const [startYear, startMonth, startDay] = splitDateParts(startDate);
  const start = `${startYear}.${startMonth}.${startDay}`;
  if (!endDate || endDate === startDate) return start;

  const [endYear, endMonth, endDay] = splitDateParts(endDate);
  const end =
    startYear === endYear
      ? `${endMonth}.${endDay}`
      : `${endYear}.${endMonth}.${endDay}`;
  return `${start} – ${end}`;
}

// 페스티벌이 아닌 단독 공연(CONCERT·EVENT…)은 모두 콘서트로 묶는다.
function liveEntryType(type: Live["type"]): ZutopiaEntryType {
  return type === "FESTIVAL" ? "festival" : "concert";
}

const LIVE_ENTRY_COLUMNS =
  "slug, title, title_ko, title_en, start_date, end_date, poster_image_url, icon_image_url, type, region, live_venue, metadata";

type LiveEntryRow = Pick<
  Live,
  | "slug"
  | "title"
  | "title_ko"
  | "title_en"
  | "start_date"
  | "end_date"
  | "poster_image_url"
  | "icon_image_url"
  | "type"
  | "region"
  | "live_venue"
  | "metadata"
>;

/** 어느 투어에도 안 묶인 공연 행 → 목록 항목(투어 slug와 같은 행은 투어 소속이라 뺀다). */
function toStandaloneLiveEntries(
  lives: LiveEntryRow[],
  tourSlugs: Set<string | null>,
  extra?: Partial<ZutopiaEntry>,
): ZutopiaEntry[] {
  return lives.flatMap((live) =>
    live.slug && !tourSlugs.has(live.slug)
      ? [
          {
            slug: live.slug,
            label: live.title_ko ?? live.title,
            name: live.title,
            titleEn: live.title_en,
            date: formatEntryDateRange(live.start_date, live.end_date),
            thumbnail: live.icon_image_url ?? live.poster_image_url ?? "",
            type: liveEntryType(live.type),
            startDate: live.start_date,
            // 온라인 공연은 도시 대신 그림 위 "온라인" 태그로(목록 카드).
            ...(isOnlineLive(live)
              ? { online: true }
              : {
                  city: extractKoreanCity(live.region),
                  cityOriginal: splitRegion(live.region).original,
                }),
            visitOrdinal: parseVisitOrdinal(live.metadata),
            ...extra,
          },
        ]
      : [],
  );
}

/**
 * 취소된 단독 공연(lives.status = 'CANCELED', 투어 소속 아님) — 공연 목록 화면에만
 * 회색·취소선으로 보여 주고 누를 수 없다. 상세 페이지·사이트맵·검색·참전 기록·
 * 통계는 getLiveEntries(ACTIVE만)를 그대로 써서 취소 공연이 끼지 않는다. 투어
 * 소속 취소 공연일은 투어 상세 일정(getTourBySlug)에서 같은 모양으로 보인다.
 */
export async function getCanceledLiveEntries(): Promise<ZutopiaEntry[]> {
  const supabase = createBuildTimeSupabaseClient();
  const [livesResult, toursResult] = await Promise.all([
    supabase
      .from("lives")
      .select(LIVE_ENTRY_COLUMNS)
      .eq("status", "CANCELED")
      .is("tour_id", null),
    supabase.from("tours").select("slug").eq("status", "ACTIVE"),
  ]);
  if (livesResult.error) {
    throw new Error(
      `취소된 공연 목록을 가져오지 못했습니다: ${livesResult.error.message}`,
    );
  }
  if (toursResult.error) {
    throw new Error(
      `투어 목록을 가져오지 못했습니다: ${toursResult.error.message}`,
    );
  }
  return toStandaloneLiveEntries(
    livesResult.data,
    new Set(toursResult.data.map((tour) => tour.slug)),
    { canceled: true },
  );
}

/**
 * 허브/카테고리 목록 카드용 — 두 출처를 하나의 목록으로 합친다.
 *
 * - lives: 어느 투어에도 안 묶인 공연만 — 페스티벌 등 단발성 출연이
 *   여기 해당한다. 투어 소속 공연(tour_id가 있거나 slug가 투어 slug와
 *   같은 행 — isTourDate 참고)은 그 투어 항목 안에 묶이므로 따로
 *   노출하지 않는다.
 * - tours: 줏토마요 자신이 헤드라이너인 콘서트(투어) — 아직 개별
 *   공연일(lives) 데이터가 하나도 없어도, 투어 자체는 목록에 나와야
 *   한다(포스터·기간만으로 카드 하나를 만든다).
 *
 * 둘 다 시작일(start_date) 기준 최신순으로 정렬해 하나의 배열로 합친다.
 */
export async function getLiveEntries(): Promise<ZutopiaEntry[]> {
  const supabase = createBuildTimeSupabaseClient();

  const [livesResult, toursResult] = await Promise.all([
    supabase
      .from("lives")
      .select(LIVE_ENTRY_COLUMNS)
      .eq("status", "ACTIVE")
      .is("tour_id", null),
    supabase
      .from("tours")
      .select(
        "slug, title, title_ko, title_en, start_date, end_date, poster_image_url, metadata",
      )
      .eq("status", "ACTIVE"),
  ]);

  if (livesResult.error) {
    throw new Error(
      `공연 목록을 가져오지 못했습니다: ${livesResult.error.message}`,
    );
  }
  if (toursResult.error) {
    throw new Error(
      `투어 목록을 가져오지 못했습니다: ${toursResult.error.message}`,
    );
  }

  const tourSlugs = new Set(toursResult.data.map((tour) => tour.slug));
  const liveEntries = toStandaloneLiveEntries(livesResult.data, tourSlugs);

  const tourEntries: ZutopiaEntry[] = toursResult.data.map((tour) => ({
    slug: tour.slug,
    label: tour.title_ko,
    name: tour.title,
    titleEn: tour.title_en,
    date: formatEntryDateRange(tour.start_date, tour.end_date),
    thumbnail: tour.poster_image_url ?? "",
    type: "tour",
    startDate: tour.start_date,
    visitOrdinal: parseVisitOrdinal(tour.metadata),
  }));

  return [...liveEntries, ...tourEntries].sort((a, b) =>
    (b.startDate ?? "").localeCompare(a.startDate ?? ""),
  );
}

const SETLIST_COLUMNS =
  "track_number, is_encore, day_number, show_number, omitted, note, songs(id, slug, title, title_ko, title_en, metadata)";
const SETLIST_SELECT = `setlists(${SETLIST_COLUMNS})`;

interface SetlistSong {
  id: string;
  slug: string;
  title: string;
  title_ko: string;
  title_en: string;
  metadata: Json | null;
  /** 커버곡(즛토마요 곡이 아님) — 곡 행 없이 note.title로 만든 가짜 곡 */
  isCover?: boolean;
  /** 커버곡의 원곡 아티스트(note.original_artist) */
  coverArtist?: string | null;
  /** 메들리 — 곡 행 없이 note.song_ids로 이어 부른 곡들 */
  medley?: LiveMedleySong[];
}

interface SetlistRow {
  track_number: number;
  is_encore: boolean;
  day_number: number | null;
  show_number: number | null;
  /** 공연일 행에서만 — 판의 이 곡을 그날 세트리스트에서 뺀다(그날만 빠진 곡) */
  omitted: boolean;
  note: Json | null;
  songs: SetlistSong;
}

/** 조회 결과 그대로 — 곡이 연결되지 않았거나(커버곡) 비활성 곡이면 songs가 null. */
type FetchedSetlistRow = Omit<SetlistRow, "songs"> & {
  songs: Omit<SetlistSong, "isCover" | "coverArtist" | "medley"> | null;
};

/**
 * 조회한 세트리스트 행을 화면용으로 맞춘다 — 곡이 연결된 행은 그대로(note.type
 * "cover"면 커버 표시만 붙여서), 곡 없이
 * note.title이 있는 행(커버곡, note.info "cover")은 그 제목으로 가짜 곡을 만들고,
 * 메들리(note.type "medley")는 note.song_ids의 곡들을 담은 한 줄로, 그 밖(비활성 곡
 * 등)은 뺀다. 커버곡 id는 "cover:제목", 메들리는 "medley:제목"이라 같은 공연 안에서
 * 다른 곡과 겹치지 않는다. 라이브 기록·통계(live-history)는 곡 행과 메들리 안의 곡을 센다.
 */
function normalizeSetlistRows(
  rows: FetchedSetlistRow[],
  songs: Map<string, LiveMedleySong>,
): SetlistRow[] {
  return rows.flatMap((row) => {
    // 곡 DB에 있는 커버곡(note.type "cover" + song_id)은 곡 그대로 두고 커버 표시만 붙인다.
    if (row.songs)
      return [
        {
          ...row,
          songs: isCoverNote(row.note)
            ? {
                ...row.songs,
                isCover: true,
                coverArtist: parseSetlistNote(row.note, "original_artist"),
              }
            : row.songs,
        },
      ];
    const title = parseSetlistNote(row.note, "title");
    if (!title) return [];
    const medleyIds = parseMedleySongIds(row.note);
    if (medleyIds) {
      const medley = medleyIds.flatMap((id) => songs.get(id) ?? []);
      if (medley.length === 0) return [];
      return [
        {
          ...row,
          songs: {
            id: `medley:${title}`,
            slug: "",
            title,
            title_ko: title,
            title_en: "",
            metadata: null,
            medley,
          },
        },
      ];
    }
    return [
      {
        ...row,
        songs: {
          id: `cover:${title}`,
          slug: "",
          title,
          // 한글 제목(note.title_kr) — 없으면 원제 그대로.
          title_ko: parseSetlistNote(row.note, "title_kr") ?? title,
          title_en: "",
          metadata: null,
          isCover: true,
          coverArtist: parseSetlistNote(row.note, "original_artist"),
        },
      },
    ];
  });
}

// 본편 먼저, 앙코르 나중, 각각 track_number 오름차순, 동률이면 day_number 오름차순.
function toSetlist(
  rows: SetlistRow[],
  isSelected: (row: SetlistRow) => boolean = () => false,
): LiveSetlistEntry[] {
  return [...rows]
    .sort(
      (a, b) =>
        Number(a.is_encore) - Number(b.is_encore) ||
        a.track_number - b.track_number ||
        (a.day_number ?? 0) - (b.day_number ?? 0),
    )
    .map((entry) => ({
      songId: entry.songs.id,
      title: entry.songs.title,
      titleKo: entry.songs.title_ko,
      titleEn: entry.songs.title_en,
      guideHref: getGuideHref(entry.songs.slug),
      trackNumber: entry.track_number,
      isEncore: entry.is_encore,
      isSelected: isSelected(entry),
      dayNumber: entry.day_number,
      showNumber: entry.show_number,
      showLabel: null,
      arrange: parseSetlistNote(entry.note, "arrange"),
      info: parseSetlistNote(entry.note, "info"),
      variation: parseSetlistNote(entry.note, "variation"),
      unreleased: parseSongMetadata(entry.songs.metadata).isUnreleased,
      isCover: !!entry.songs.isCover,
      coverArtist: entry.songs.coverArtist ?? null,
      cover: null,
      medley: entry.songs.medley ?? null,
    }));
}

/**
 * 곡 id → 세트리스트에 보여줄 곡 정보(커버는 곡 목록과 같은 getSongCoverSrc 규칙 — 곡
 * 커버, 없으면 첫 앨범 커버). 곡 목록이 쓰는 getSongsWithAlbums(cache)를 그대로 써서
 * 빌드 중 조회가 늘지 않는다.
 */
const getSetlistSongs = cache(
  async (): Promise<Map<string, LiveMedleySong>> => {
    const songs = await getSongsWithAlbums();
    return new Map(
      songs.map((song) => [
        song.id,
        {
          songId: song.id,
          title: song.title,
          titleKo: song.title_ko,
          titleEn: song.title_en,
          guideHref: getGuideHref(song.slug),
          unreleased: parseSongMetadata(song.metadata).isUnreleased,
          cover: getSongCoverSrc(song),
        },
      ]),
    );
  },
);

/** 세트리스트 줄에 곡 커버를 붙인다(커버곡 "cover:…"·모르는 곡은 null). */
function withCovers(
  entries: LiveSetlistEntry[],
  songs: Map<string, LiveMedleySong>,
): LiveSetlistEntry[] {
  return entries.map((entry) => ({
    ...entry,
    cover: entry.medley?.[0]?.cover ?? songs.get(entry.songId)?.cover ?? null,
  }));
}

/**
 * 투어 공연일 세트리스트 = 투어 공통 곡(setlists.tour_id) + 그 공연일에만
 * 있는 곡(setlists.live_id)을 track_number로 합친 것. 공연일 쪽에만 있는
 * 곡은 "선택곡"으로 표시한다 — 투어 공통 세트리스트의 빈 번호 자리를
 * 공연일마다 다른 곡으로 채우는 구성이다.
 *
 * 같은 곡이 양쪽에 다 있으면 한 번만, 공통 곡으로 보여주되 번호(·앙코르·
 * 일차)는 공연일 쪽을 따른다 — 공연일 세트리스트가 그날의 실제 순서라서다.
 * 투어 공통에선 15번인 곡이 어느 공연일엔 14번이면(예: INTENSE 홍콩의 잔기),
 * 투어 번호를 남기면 그 공연일의 15번 곡과 번호가 겹치고 14번이 빈다.
 */
function mergeTourSetlist(
  rawTourRows: SetlistRow[],
  allLiveRows: SetlistRow[],
  /** 공연의 일차들(하루 공연이면 [1]) — 일차를 지정한 "그날만 빠진 곡"에 쓴다 */
  days: number[] = [1],
): LiveSetlistEntry[] {
  const tourRows = omitTourRows(
    rawTourRows,
    allLiveRows.filter((row) => row.omitted),
    days,
  );
  const rawLiveRows = allLiveRows.filter((row) => !row.omitted);
  const tourSongIds = new Set(tourRows.map((row) => row.songs.id));
  const liveRows = collapseRepeatedDays(rawLiveRows, tourSongIds);
  const liveSongIds = new Set(liveRows.map((row) => row.songs.id));
  // 공연일에도 있는 공통 곡은 공연일 행으로 대신한다(번호를 공연일 기준으로).
  // 그날 행과 번호가 겹치면 그날 행이 그 번호를, 공통 곡은 뒤로(track-shift.ts).
  const tourOnly = shiftTourRowsByDay(
    tourRows.filter((row) => !liveSongIds.has(row.songs.id)),
    liveRows,
    days,
  );
  const selected = new Set(
    liveRows.filter((row) => !tourSongIds.has(row.songs.id)),
  );
  return toSetlist([...tourOnly, ...liveRows], (row) => selected.has(row));
}

/**
 * 그날 행과 번호가 겹치는 공통 행을 뒤로 민다(track-shift.ts) — 여러 날 공연은 날마다
 * 따로 밀고, 날마다 번호가 달라진 공통 행은 날마다 한 줄씩(그날 번호)으로 나눈다
 * (collapseRepeatedDays가 공통 곡을 날마다 나누는 것과 같은 결). 회차(show)는 나누지
 * 않는다 — 그날 회차들의 행 번호를 모두 피한다.
 */
function shiftTourRowsByDay(
  tourRows: SetlistRow[],
  liveRows: SetlistRow[],
  days: number[],
): SetlistRow[] {
  if (days.length < 2) return shiftTourRows(tourRows, liveRows);
  const onDay = (day: number) => (row: SetlistRow) =>
    row.day_number == null || row.day_number === day;
  const perDay = days.map((day) => {
    const rows = tourRows.filter(onDay(day));
    const numbers = shiftedTrackNumbers(rows, liveRows.filter(onDay(day)));
    return new Map(rows.map((row, i) => [row, numbers[i]!]));
  });
  const renumber = (row: SetlistRow, number: number) =>
    number === row.track_number ? row : { ...row, track_number: number };
  return tourRows.flatMap((row) => {
    if (row.day_number != null) {
      const i = days.indexOf(row.day_number);
      return [i < 0 ? row : renumber(row, perDay[i].get(row)!)];
    }
    const numbers = days.map((_, i) => perDay[i].get(row)!);
    if (new Set(numbers).size === 1) return [renumber(row, numbers[0])];
    return days.map((day, i) => ({
      ...row,
      day_number: day,
      track_number: numbers[i],
    }));
  });
}

/**
 * 공연일 행의 "그날만 빠진 곡"(omitted)을 판의 공통 행에서 뺀다. 일차가 없으면 그
 * 공연 전체에서, 일차가 있으면 그날만 — 공통 행을 나머지 일차의 행으로 나눠 둔다.
 */
function omitTourRows(
  tourRows: SetlistRow[],
  omittedRows: SetlistRow[],
  days: number[],
): SetlistRow[] {
  if (omittedRows.length === 0) return tourRows;
  return tourRows.flatMap((row) => {
    const omits = omittedRows.filter(
      (omit) =>
        omit.songs.id === row.songs.id && omit.is_encore === row.is_encore,
    );
    if (omits.length === 0) return [row];
    if (omits.some((omit) => omit.day_number == null)) return [];
    const omittedDays = new Set(omits.map((omit) => omit.day_number));
    return days
      .filter((day) => !omittedDays.has(day))
      .map((day) => ({ ...row, day_number: day }));
  });
}

/**
 * 이틀 이상 공연(day_number가 있는 공연일)에서 날마다 세트리스트 전체를 따로
 * 등록한 경우, 같은 곡이 날마다 한 줄씩 반복되지 않게 한 줄로 합친다.
 * - 투어 공통 곡: 날마다 번호가 같으면 한 줄(일차 없음), 날마다 다르면 날마다
 *   한 줄씩(그날 번호) — 공연일을 날마다 나눠 보여 주므로(splitTourDateByDay) 한
 *   번호로 합치면 다른 날에 번호가 겹치거나 빈다. 같은 날 안에서는 가장 많이 쓰인
 *   번호(같으면 모든 날 기준으로 많이 쓰인 번호, 그래도 같으면 작은 번호) — 그날
 *   데이터에 같은 곡이 두 번 잘못 들어가도 제자리를 지킨다.
 * - 그 밖의 곡(선택곡): 모든 날에 같은 번호로 불렸으면 한 줄(일차 없음), 아니면
 *   날마다 따로(DAY 1·DAY 2 배지). 번호가 다르면 다른 선택곡 자리라서 합치지
 *   않는다(cosdan 2025-11-18~19: 黒猫のタンゴ가 첫째날 10번, 둘째날 9번).
 */
function collapseRepeatedDays(
  rows: SetlistRow[],
  tourSongIds: Set<string>,
): SetlistRow[] {
  const days = new Set(
    rows.flatMap((row) => (row.day_number == null ? [] : [row.day_number])),
  );
  if (days.size < 2) return rows;

  const groups = new Map<string, SetlistRow[]>();
  for (const row of rows) {
    const key = `${row.songs.id}-${row.is_encore}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  // 가장 많이 쓰인 번호의 행(같으면 앞 행)
  // 가장 많이 쓰인 번호의 행 — 같으면 tieBreak(모든 날 기준 횟수)가 많은 번호, 그래도
  // 같으면 번호가 작은 행(DB가 주는 행 순서에 따라 빌드마다 바뀌지 않게).
  const countNumbers = (list: SetlistRow[]) => {
    const count = new Map<number, number>();
    for (const row of list)
      count.set(row.track_number, (count.get(row.track_number) ?? 0) + 1);
    return count;
  };
  const mostUsed = (list: SetlistRow[], tieBreak = countNumbers(list)) => {
    const count = countNumbers(list);
    const score = (row: SetlistRow) => [
      count.get(row.track_number) ?? 0,
      tieBreak.get(row.track_number) ?? 0,
      -row.track_number,
    ];
    return list.reduce((picked, row) => {
      const [a, b] = [score(row), score(picked)];
      for (let i = 0; i < a.length; i++)
        if (a[i] !== b[i]) return a[i] > b[i] ? row : picked;
      return picked;
    });
  };
  return [...groups.values()].flatMap((group) => {
    if (tourSongIds.has(group[0].songs.id)) {
      const byDay = new Map<number | null, SetlistRow[]>();
      for (const row of group)
        byDay.set(row.day_number, [...(byDay.get(row.day_number) ?? []), row]);
      // 같은 날 안에서 동점이면(그날 같은 곡이 두 번 잘못 들어간 경우) 모든 날 기준 번호로.
      const overall = countNumbers(group);
      const picks = [...byDay.values()].map((list) => mostUsed(list, overall));
      if (new Set(picks.map((row) => row.track_number)).size === 1)
        return [{ ...picks[0], day_number: null }];
      return picks;
    }
    const groupDays = new Set(group.map((row) => row.day_number));
    // 모든 날에 같은 번호로 불린 곡이면 일차 없이 한 줄 — 양일 같은 선택곡은
    // "선택곡" 배지만 남는다.
    const sameEveryDay =
      [...days].every((day) => groupDays.has(day)) &&
      new Set(group.map((row) => row.track_number)).size === 1;
    if (!sameEveryDay) return group;
    return [{ ...mostUsed(group), day_number: null }];
  });
}

/**
 * 사이트맵 lastmod용 — 목록 항목 slug → 마지막으로 고친 시각(ISO, 계산은
 * computeLastModified). 공연·투어·세트리스트를 고치면 DB 트리거가 그 공연·투어의
 * updated_at을 올린다(20261118000000_touch_updated_at.sql, 20261118010000_refine_updated_at_triggers.sql).
 */
export async function getLiveLastModified(): Promise<Map<string, string>> {
  const supabase = createBuildTimeSupabaseClient();
  const [livesResult, toursResult] = await Promise.all([
    // 취소된 공연일도 투어 상세 일정엔 보이므로 status로 거르지 않는다(읽기 정책이 정함).
    supabase.from("lives").select("slug, tour_id, updated_at"),
    supabase
      .from("tours")
      .select("id, slug, updated_at")
      .eq("status", "ACTIVE"),
  ]);
  if (livesResult.error) {
    throw new Error(
      `공연 수정 시각을 가져오지 못했습니다: ${livesResult.error.message}`,
    );
  }
  if (toursResult.error) {
    throw new Error(
      `투어 수정 시각을 가져오지 못했습니다: ${toursResult.error.message}`,
    );
  }

  return computeLastModified(livesResult.data, toursResult.data);
}

/**
 * 상세 페이지용 — 공연 정보 + 세트리스트(본편 먼저, 앙코르 나중, 각각
 * track_number 오름차순). 없는 슬러그는 null(호출부에서 notFound() 처리).
 * generateMetadata와 페이지 컴포넌트가 같은 slug로 각자 호출하므로 React
 * cache()로 감싸 같은 렌더 패스 안에서 중복 Supabase 조회를 막는다.
 */
export const getLiveBySlug = cache(
  async (slug: string): Promise<LiveDetail | null> => {
    const supabase = createBuildTimeSupabaseClient();
    const { data, error } = await supabase
      .from("lives")
      .select(`*, ${SETLIST_SELECT}`)
      .eq("slug", slug)
      .eq("status", "ACTIVE")
      .eq("setlists.songs.status", "ACTIVE")
      .maybeSingle();

    if (error) {
      throw new Error(`공연 정보를 가져오지 못했습니다: ${error.message}`);
    }
    if (!data) return null;

    const { setlists, ...live } = data;
    const songs = await getSetlistSongs();
    // "그날만 빠진 곡"(omitted)은 투어 공통 행에 대한 표시라 단독 공연엔 쓰지 않는다.
    return {
      ...live,
      setlist: withCovers(
        toSetlist(
          normalizeSetlistRows(
            setlists.filter((row) => !row.omitted),
            songs,
          ),
        ),
        songs,
      ),
    };
  },
);

/**
 * 투어 상세 페이지용. 투어에 묶인 개별 공연일(lives.tour_id로 연결)은 자기
 * slug/상세 페이지가 없고 투어 slug 하나를 공유한다 — 공연일마다 장소,
 * 포스터/추가 이미지, 세트리스트만 함께 내려주고, 티켓·음원 링크는 tours
 * 행의 컬럼을 쓴다. 아직 공연일이 없는 투어는 dates가 빈 배열이 된다.
 * getLiveBySlug와 마찬가지로 같은 렌더 패스 안 중복 조회를 막기 위해
 * cache()로 감싼다.
 */
export const getTourBySlug = cache(
  async (slug: string): Promise<TourDetail | null> => {
    const supabase = createBuildTimeSupabaseClient();
    const { data: tour, error } = await supabase
      .from("tours")
      .select("*")
      .eq("slug", slug)
      .eq("status", "ACTIVE")
      .maybeSingle();

    if (error) {
      throw new Error(`투어 정보를 가져오지 못했습니다: ${error.message}`);
    }
    if (!tour) return null;

    const [setlistResult, versionsResult] = await Promise.all([
      supabase
        .from("setlists")
        .select(`version_id, ${SETLIST_COLUMNS}`)
        .eq("tour_id", tour.id)
        .eq("songs.status", "ACTIVE"),
      supabase
        .from("tour_setlist_versions")
        .select("id, starts_on, label, fixed")
        .eq("tour_id", tour.id)
        .order("starts_on", { ascending: true }),
    ]);
    if (setlistResult.error) {
      throw new Error(
        `투어 세트리스트를 가져오지 못했습니다: ${setlistResult.error.message}`,
      );
    }
    if (versionsResult.error) {
      throw new Error(
        `투어 세트리스트 판을 가져오지 못했습니다: ${versionsResult.error.message}`,
      );
    }
    const versions: TourVersion[] = versionsResult.data.map((version) => ({
      id: version.id,
      startsOn: version.starts_on,
      label: version.label,
      fixed: version.fixed,
    }));
    // 판마다 그 판의 투어 공통 행 — 판이 하나도 없으면(예전 데이터) 모두 한 판으로.
    const tourRowsOf = (versionId: string | null) =>
      normalizeSetlistRows(
        setlistResult.data.filter(
          (row) => versionId === null || row.version_id === versionId,
        ),
        songs,
      );

    const { data: lives, error: livesError } = await supabase
      .from("lives")
      .select(
        `id, start_date, end_date, live_date, setlist_version_id, country, region, live_venue, icon_image_url, poster_image_url, additional_image_urls, status, metadata, ${SETLIST_SELECT}`,
      )
      .or(tourDateFilter(tour))
      // 취소된 공연일도 일정엔 회색·취소선으로 남긴다(누를 수 없음, TourDateNav).
      .in("status", ["ACTIVE", "CANCELED"])
      .eq("setlists.songs.status", "ACTIVE")
      .order("start_date", { ascending: true });

    if (livesError) {
      throw new Error(
        `투어 공연 목록을 가져오지 못했습니다: ${livesError.message}`,
      );
    }

    // 이틀 이상인 공연일은 날마다 한 행으로, 하루 여러 회차(metadata.shows)면 회차마다
    // 한 행으로 나눈다(일정 행·펼침이 그 공연 것만, live-days.ts).
    const songs = await getSetlistSongs();
    const dates = lives.flatMap((live) => {
      // 날마다 나눈 행을 다시 회차로 — 일차는 나눈 행의 DAY, live_date로 하루만 보이는
      // 공연일은 그날이 몇째 날인지(live-history/units.ts와 같은 기준).
      const liveDay = live.live_date
        ? diffDays(live.start_date, live.live_date) + 1
        : 1;
      const byShow = (days: TourDateEntry[]) =>
        days.flatMap((date) =>
          splitTourDateByShow(date, live.metadata, date.dayNumber ?? liveDay),
        );
      const { city, original } = splitRegion(live.region);
      const canceled = live.status === "CANCELED";
      const dayCount =
        diffDays(live.start_date, live.end_date ?? live.start_date) + 1;
      const days = Array.from(
        { length: Math.max(1, dayCount) },
        (_, i) => i + 1,
      );
      const liveRows = normalizeSetlistRows(live.setlists, songs);
      // 판 하나로 만든 공연일 행 — 이틀 이상이면 splitTourDateByDay가 날마다 나눈다.
      const entryFor = (version: TourVersion | null): TourDateEntry => ({
        id: live.id,
        date: formatLiveDateRange(live.start_date, live.end_date),
        startDate: live.start_date,
        endDate: live.end_date,
        country: live.country,
        city,
        cityOriginal: original,
        region: live.region,
        venue: displayVenue(live.live_venue),
        iconImageUrl: live.icon_image_url,
        posterImageUrl: live.poster_image_url,
        additionalImageUrls: live.additional_image_urls ?? [],
        canceled,
        ...(version && { versionId: version.id }),
        // 취소된 공연일엔 투어 공통 세트리스트도 얹지 않는다(불린 곡이 없다).
        setlist: canceled
          ? []
          : withCovers(
              mergeTourSetlist(tourRowsOf(version?.id ?? null), liveRows, days),
              songs,
            ),
      });
      // 공연일의 판 — 직접 지정한 판, 아니면 그날 날짜로(tour-versions.ts). live_date로
      // 하루만 보이거나 나누지 않는 공연일(취소)은 판 하나.
      if (live.live_date || canceled || days.length < 2) {
        const version = versionForDate(
          versions,
          live.live_date ?? live.start_date,
          live.setlist_version_id,
        );
        return byShow(splitTourDateByDay(entryFor(version), live.live_date));
      }
      // 여러 날 공연은 날마다 그날의 판 — 판 경계에 걸친 양일 공연(genso-dodan
      // 2023-04-20·21)도 날마다 다른 판의 세트리스트·탭에 들어간다.
      const dayVersions = versionsForDays(
        versions,
        live.start_date,
        days.length,
        live.setlist_version_id,
      );
      if (new Set(dayVersions.map((version) => version?.id)).size === 1)
        return byShow(splitTourDateByDay(entryFor(dayVersions[0])));
      return byShow(
        dayVersions.map(
          (version, i) => splitTourDateByDay(entryFor(version))[i],
        ),
      );
    });

    // 투어 공통 세트리스트(공연일마다 바뀌는 선택곡 제외) — 판마다 하나씩 상세에서
    // 보여주고, 공연일 행엔 그날의 선택곡만 미리 보여준다(TourDateNav·TourCommonSetlist).
    const setlists: TourSetlistVersion[] =
      versions.length > 0
        ? versions.map((version) => ({
            id: version.id,
            label: version.label,
            startsOn: version.startsOn,
            endsOn: versionEndsOn(versions, version),
            entries: withCovers(toSetlist(tourRowsOf(version.id)), songs),
          }))
        : setlistResult.data.length > 0
          ? [
              {
                id: "all",
                label: null,
                startsOn: tour.start_date,
                endsOn: null,
                entries: withCovers(toSetlist(tourRowsOf(null)), songs),
              },
            ]
          : [];
    return { ...tour, setlists, dates };
  },
);
