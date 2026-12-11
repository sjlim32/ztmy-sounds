import type { Metadata } from "next";
import { getLiveHistory } from "@/features/zutopia/live-history/data";
import {
  inPersonUnits,
  toClientUnit,
} from "@/features/zutopia/live-history/units";
import { getSongsWithAlbums } from "@/features/zutopia/song-db/data";
import { getSongCoverSrc } from "@/features/zutopia/song-db/song-album-grouping";
import { parseSongMetadata } from "@/features/zutopia/song-db/song-metadata";
import { AttendanceView } from "@/features/zutopia/attendance/components/AttendanceView";
import type { AttendanceSong } from "@/features/zutopia/attendance/summarize";
import { getDictionary } from "@/i18n/dictionaries";
import { langSwitchHref, type Lang } from "@/i18n/locales";
import { FEED_ALTERNATE_TYPES } from "@/lib/seo";

const PATH = "/zutopia/attendance";

/** 참전 기록 페이지 메타데이터 — 언어별 제목·설명과 서로를 가리키는 언어판 주소. */
export function attendanceMetadata(lang: Lang): Metadata {
  const { meta } = getDictionary(lang).attendance;
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: langSwitchHref(PATH, lang),
      languages: {
        ko: PATH,
        ja: langSwitchHref(PATH, "ja"),
        en: langSwitchHref(PATH, "en"),
        "x-default": PATH,
      },
      types: FEED_ALTERNATE_TYPES,
    },
  };
}

/**
 * 참전 기록 페이지 본문 — 한국어(app/(pages)/zutopia/attendance)와 일본어·영어
 * (app/[lang]/zutopia/attendance)가 같이 쓴다. 언어는 화면이 사전(I18nProvider)에서 읽는다.
 */
export async function AttendancePage({ lang }: { lang: Lang }) {
  const [history, songs] = await Promise.all([
    getLiveHistory(),
    getSongsWithAlbums(),
  ]);

  // 원곡·발매곡만 — 라이브 기록은 원곡 기준으로 세고, 미공개곡은 넣지 않는다.
  // 협업곡은 넣되 collab 표시를 달아, 들었으면 들은 곡에만 들어가고 "못 들은 곡"엔
  // 들어가지 않게 한다(summarizeAttendance).
  const attendanceSongs: AttendanceSong[] = songs
    .filter(
      (song) =>
        !song.original_song_id &&
        !parseSongMetadata(song.metadata).isUnreleased,
    )
    .map((song) => ({
      id: song.id,
      slug: song.slug,
      title: song.title,
      titleKo: song.title_ko,
      titleEn: song.title_en,
      releaseDate: song.release_date,
      coverSrc: getSongCoverSrc(song),
      ...(parseSongMetadata(song.metadata).collab && { collab: true }),
    }));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">{getDictionary(lang).attendance.meta.title}</h1>
      <AttendanceView
        // 체크할 공연은 현장 공연만(온라인 공연은 참전 기록에서 뺀다).
        units={inPersonUnits(history.units).map(toClientUnit)}
        upcoming={inPersonUnits(history.upcoming).map(toClientUnit)}
        songs={attendanceSongs}
        liveCounts={Object.fromEntries(
          Object.entries(history.statsBySongId).map(([id, stat]) => [
            id,
            stat.count,
          ]),
        )}
        firstUnitIds={Object.fromEntries(
          Object.entries(history.statsBySongId).map(([id, stat]) => [
            id,
            stat.firstUnitId,
          ]),
        )}
      />
    </div>
  );
}
