import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import { koreaDate } from "@/lib/korea-date";
import { getLiveHistory } from "@/features/zutopia/live-history/data";
import {
  getAlbumsWithSongs,
  getSongsWithAlbums,
} from "@/features/zutopia/song-db/data";
import { getSongCoverSrc } from "@/features/zutopia/song-db/song-album-grouping";
import { parseSongMetadata } from "@/features/zutopia/song-db/song-metadata";
import { buildTimelineEvents } from "@/features/zutopia/timeline/events";
import { TimelineView } from "@/features/zutopia/timeline/components/TimelineView";

/** 메타데이터 — 언어별 제목·설명과 언어판 주소. */
export function timelineMetadata(lang: Lang): Metadata {
  const text = getDictionary(lang).pages.timeline;
  return {
    title: text.title,
    description: text.description,
    alternates: pageAlternates("/zutopia/timeline", lang),
  };
}

/** 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export async function TimelinePage({ lang }: { lang: Lang }) {
  const dictionary = getDictionary(lang);
  const [history, songs, albums] = await Promise.all([
    getLiveHistory(),
    getSongsWithAlbums(),
    getAlbumsWithSongs(),
  ]);

  // 원곡만 — 편곡·버전 곡은 원곡과 같은 노래라 연혁에선 원곡 발매만 남긴다.
  // 협업곡은 활동 이력이라 남기고 "협업" 태그로 구분한다.
  const events = buildTimelineEvents(
    {
      songs: songs
        .filter((song) => !song.original_song_id)
        .map((song) => {
          const { isUnreleased, collab } = parseSongMetadata(song.metadata);
          return {
            id: song.id,
            slug: song.slug,
            title: song.title,
            titleKo: song.title_ko,
            titleEn: song.title_en,
            releaseDate: song.release_date,
            unreleased: isUnreleased,
            collab: collab !== null,
            albumIds: song.albums.map((album) => album.id),
            coverSrc: getSongCoverSrc(song),
          };
        }),
      albums: albums.map((album) => ({
        id: album.id,
        slug: album.slug,
        title: album.title,
        titleKo: album.title_ko,
        titleEn: album.title_en,
        releaseDate: album.release_date,
        coverSrc: album.cover_image_url,
        typeLabel: dictionary.songDb.albumOrdinal(
          dictionary.zutopia.albumTypeShort[album.album_type],
          album.album_number,
        ),
      })),
      units: history.units,
      upcomingUnits: history.upcoming,
      today: koreaDate(),
    },
    lang,
  );

  return (
    <div>
      <h1 className="sr-only">{dictionary.pages.timeline.h1}</h1>
      <TimelineView events={events} />
    </div>
  );
}
