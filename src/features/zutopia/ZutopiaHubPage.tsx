import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { thumbSrc } from "@/lib/thumb";
import { ZUTOPIA_CATEGORIES, categoryText } from "@/features/zutopia/registry";
import { summarizeEntryTypes } from "@/features/zutopia/types";
import { ZutopiaHubCard } from "@/features/zutopia/components/ZutopiaHubCard";
import { ZutopiaSectionTitle } from "@/features/zutopia/components/ZutopiaSectionTitle";
import { MOCK_EXAMS } from "@/features/zutopia/quiz/data";
import { UNKNOWN_COVER_SRC } from "@/features/zutopia/lives/artwork";
import {
  getAlbumCounts,
  getReleasedSongCount,
} from "@/features/zutopia/song-db/data";
import { ALBUM_TYPE_ORDER } from "@/features/zutopia/song-db/labels";
import { getLiveHistory } from "@/features/zutopia/live-history/data";
import { inPersonUnits } from "@/features/zutopia/live-history/units";
import { koreaDate } from "@/lib/korea-date";
import { getZutopiaSearchIndex } from "@/features/zutopia/search/data";
import { ZutopiaSearch } from "@/features/zutopia/search/components/ZutopiaSearch";
import { getStatSections } from "@/features/zutopia/stats/data";

// 참전 기록·연혁·퀴즈 카드 그림 — 투어 키 비주얼, 최신 정규 앨범 표지, 물음표
// 우니구리(세트리스트에서 커버 없는 곡에 쓰는 그림). R2에서 줄여 받는다.
const ATTENDANCE_CARD_IMAGE = thumbSrc(
  "https://assets.ztmy-sounds.fans/concert/2026/zomcra_kv.webp",
  360,
);
const TIMELINE_CARD_IMAGE = thumbSrc(
  "https://assets.ztmy-sounds.fans/full-album/04_keisoudo_jk.webp",
  360,
);
const QUIZ_CARD_IMAGE = thumbSrc(UNKNOWN_COVER_SRC, 360);

/** 즛토피아 첫 화면 메타데이터 — 제목·설명은 레이아웃, 여기선 언어판 주소만. */
export function zutopiaHubMetadata(lang: Lang): Metadata {
  return { alternates: pageAlternates("/zutopia", lang) };
}

/** 즛토피아 첫 화면 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export async function ZutopiaHubPage({ lang }: { lang: Lang }) {
  const dictionary = getDictionary(lang);
  const text = dictionary.pages;
  const hub = dictionary.zutopia.hub;
  const [
    releasedSongCount,
    albumCounts,
    searchIndex,
    liveHistory,
    categoryCards,
    statSections,
  ] = await Promise.all([
    getReleasedSongCount(),
    getAlbumCounts(),
    getZutopiaSearchIndex(),
    getLiveHistory(),
    Promise.all(
      ZUTOPIA_CATEGORIES.map(async (category) => ({
        category,
        entries: await category.getEntries(),
      })),
    ),
    getStatSections(lang),
  ]);

  // 연혁 카드 하단 — 첫 발매 연도부터 올해까지. 검색 인덱스에 곡 발매 연도가
  // 이미 있어서 따로 조회하지 않는다.
  const firstYear = Math.min(
    ...searchIndex.songs
      .map((song) => Number(song.releaseYear))
      .filter(Boolean),
  );
  const thisYear = Number(koreaDate().slice(0, 4));

  // 통계 카드 그림 — 라이브 최다 곡(1위) 표지.
  const topSong = statSections
    .flatMap((section) => section.records)
    .find((record) => record.id === "song-most-played")?.rows[0];

  return (
    <div className="flex flex-col gap-8">
      {/* 페이지 이름은 헤더(SiteHeader)에 있어서 본문 제목은 화면 읽기·검색
      노출용으로만 둔다. */}
      <h1 className="sr-only">{text.hub.h1}</h1>

      {/* 검색어가 있으면 아래 카드 대신 곡·앨범·공연 검색 결과가 나온다. */}
      <ZutopiaSearch index={searchIndex}>
        {/* 아카이브(공식 기록 정리)와 플레이그라운드(직접 해 보는 것) 두 묶음을
            세로로 쌓는다. 한 줄 카드 수는 모바일·태블릿 2장, PC 4장으로 고정 —
            카드가 적은 묶음도 칸 크기는 같고 남는 칸은 비워 둔다. */}
        <div className="flex flex-col gap-8">
          <HubSection title={hub.archive}>
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="/zutopia/songs"
                title={hub.discography}
                // 미공개곡을 뺀 곡 수 + 앨범 종류별 수(없는 종류는 생략).
                meta={[
                  hub.songCount(releasedSongCount),
                  ...ALBUM_TYPE_ORDER.filter(
                    (type) => albumCounts[type] > 0,
                  ).map(
                    (type) =>
                      `${dictionary.zutopia.albumTypeShort[type]} ${albumCounts[type]}`,
                  ),
                ].join(" · ")}
                imageUrl="/assets/zutopia/components/song_db.webp"
              />
            </li>
            {categoryCards.map(({ category, entries }) => (
              <li key={category.slug}>
                <ZutopiaHubCard
                  lang={lang}
                  href={`/zutopia/${category.slug}`}
                  title={categoryText(category, lang).label}
                  meta={summarizeEntryTypes(entries, dictionary.zutopia)}
                  imageUrl={category.image}
                />
              </li>
            ))}
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="/zutopia/timeline"
                title={hub.timeline}
                meta={hub.timelineMeta(
                  firstYear,
                  thisYear,
                  thisYear - firstYear + 1,
                )}
                imageUrl={TIMELINE_CARD_IMAGE}
              />
            </li>
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="/zutopia/stats"
                title={hub.stats}
                meta={hub.statsMeta}
                imageUrl={
                  topSong?.image ? thumbSrc(topSong.image, 360) : undefined
                }
              />
            </li>
            <li>
              <ZutopiaHubCard lang={lang} href={null} title={hub.bluray} />
            </li>
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="https://zutomayo.net/collabo/"
                title={hub.collabo}
                imageUrl="/assets/zutopia/components/collabo.webp"
              />
            </li>
          </HubSection>

          <HubSection title={hub.playground}>
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="/zutopia/attendance"
                title={hub.attendance}
                meta={hub.attendanceMeta(
                  inPersonUnits(liveHistory.units).length,
                )}
                imageUrl={ATTENDANCE_CARD_IMAGE}
              />
            </li>
            <li>
              <ZutopiaHubCard
                lang={lang}
                href="/zutopia/quiz"
                title={hub.quiz}
                meta={hub.quizMeta(MOCK_EXAMS.length)}
                imageUrl={QUIZ_CARD_IMAGE}
              />
            </li>
            <li>
              <ZutopiaHubCard lang={lang} href={null} title={hub.quizStats} />
            </li>
          </HubSection>
        </div>
      </ZutopiaSearch>
    </div>
  );
}

/** 허브 카드 묶음 하나 — 이름 줄(ZutopiaSectionTitle, 오른쪽 가는 선) + 카드 목록. */
function HubSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <ZutopiaSectionTitle>{title}</ZutopiaSectionTitle>
      <ul
        className={cn(
          "grid grid-cols-2 gap-3",
          "tablet:gap-4",
          "pc:grid-cols-4",
        )}
      >
        {children}
      </ul>
    </section>
  );
}
