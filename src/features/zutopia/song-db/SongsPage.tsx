import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import { Suspense } from "react";
import { getSongsWithAlbums } from "@/features/zutopia/song-db/data";
import {
  getLiveHistory,
  getOriginalOf,
} from "@/features/zutopia/live-history/data";
import { toSongLiveSummaries } from "@/features/zutopia/live-history/summary";
import { SongListView } from "@/features/zutopia/song-db/components/SongListView";

/** 메타데이터 — 언어별 제목·설명과 언어판 주소. */
export function songsMetadata(lang: Lang): Metadata {
  const text = getDictionary(lang).pages.songs;
  return {
    title: text.title,
    description: text.description,
    alternates: pageAlternates("/zutopia/songs", lang),
  };
}

/** 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export async function SongsPage({ lang }: { lang: Lang }) {
  const [songs, liveHistory, originalOf] = await Promise.all([
    getSongsWithAlbums(),
    getLiveHistory(),
    getOriginalOf(),
  ]);
  const liveSummaries = toSongLiveSummaries(
    songs.map((song) => song.id),
    liveHistory,
    originalOf,
    lang,
  );

  // 페이지 이름·곡·앨범 사이 이동은 헤더(SiteHeader)가 맡아서, 본문엔 화면에
  // 안 보이는 제목(h1)만 둔다(화면 읽기·검색 노출용).
  return (
    <div>
      <h1 className="sr-only">{getDictionary(lang).pages.songs.h1}</h1>
      {/* SongListView가 드로어 상태를 URL 쿼리스트링(useSearchParams)
      으로 들고 있어서(SongListView 주석 참고), 정적 export 빌드
      요구사항대로 Suspense로 감싸야 한다. */}
      <Suspense fallback={null}>
        <SongListView songs={songs} liveSummaries={liveSummaries} />
      </Suspense>
    </div>
  );
}
