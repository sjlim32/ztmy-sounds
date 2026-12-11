import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";
import { SectionHeader } from "@/components/SectionHeader";
import { venueText } from "@/features/zutopia/place-names";
import {
  displayCity,
  displayVenue,
  isOnlineText,
  splitRegion,
} from "@/features/zutopia/lives/region";
import { Setlist } from "@/features/zutopia/lives/Setlist";
import { setlistSongCount } from "@/features/zutopia/lives/medley";
import { splitLiveDays } from "@/features/zutopia/lives/live-days";
import { formatTourPeriod } from "@/features/zutopia/lives/tour-period";
import { TourOverview } from "@/features/zutopia/lives/TourOverview";
import {
  DetailExtras,
  DetailHeader,
  DetailLink,
  siteLabel,
  type DetailFact,
} from "@/features/zutopia/lives/DetailHeader";
import type { LiveDetail } from "@/features/zutopia/lives/types";
import { parseVisitOrdinal } from "@/features/zutopia/lives/visit";

/**
 * CONTENT_BY_KEY에 이 공연 전용 콘텐츠가 없을 때 쓰는 기본 상세 뷰 — 투어 상세
 * (DefaultTourContent)와 같은 뼈대: 공용 머리(DetailHeader — 포스터는 한 단계 크게, 정보
 * 카드에 날짜·장소·지역·공식 사이트·음원/X 링크) 아래 본문, 맨 아래 "공연 정보"(DetailExtras —
 * Variation·아이콘·추가 이미지). 본문은 공연 형태에 따라:
 * - 이틀 이상 단독 공연(live-days.ts splitLiveDays): 투어와 같은 목록-상세 2단(TourOverview —
 *   왼쪽 DAY별 일정, 오른쪽 공통 세트리스트 또는 그날 세트리스트).
 * - 하루 공연·페스티벌: 구역 제목 줄("공연 세트리스트 · n곡") + 세트리스트 카드. 날짜·장소는
 *   머리 정보 카드에 이미 있어 세트리스트 카드에 다시 두지 않는다.
 * 나중에 이 공연의 content.mdx를 만들면 CONTENT_BY_KEY에 등록해 이 기본 뷰를 덮어쓰면 된다.
 */
export function DefaultLiveContent({
  live,
  lang,
}: {
  live: LiveDetail;
  lang: Lang;
}) {
  const text = getDictionary(lang).lives;
  const days = splitLiveDays(live);
  // 대표 그림 — 포스터가 없으면 아이콘(목록 카드 그림)으로 대신한다.
  const heroImageUrl = live.poster_image_url ?? live.icon_image_url;
  // 추가 이미지 묶음 — 맨 앞에 아이콘 이미지(icon_image_url, 목록 카드 그림)를
  // 함께 둔다. 대표 그림과 같거나 추가 이미지에 이미 있는 그림이면 빼서 한 번만.
  const showIcon =
    !!live.icon_image_url &&
    live.icon_image_url !== heroImageUrl &&
    !live.additional_image_urls?.includes(live.icon_image_url);
  const extraImages = [
    ...(showIcon && live.icon_image_url
      ? [{ src: live.icon_image_url, alt: text.detail.iconAlt(live.title) }]
      : []),
    ...(live.additional_image_urls ?? []).map((url, i) => ({
      src: url,
      alt: text.detail.extraAlt(live.title, i + 1),
    })),
  ];

  // 정보 카드 — 날짜(출연일이 있으면 그날 하루), 장소(한국어 이름, 지도 링크), 지역, 공식 사이트.
  const online = isOnlineText(live.live_venue);
  // 한국어는 한국어 이름, 일본어·영어는 원어 이름(온라인이면 그 언어 "온라인 라이브")
  const venue = online
    ? text.online
    : venueText(displayVenue(live.live_venue), lang);
  const facts: DetailFact[] = [
    {
      label: text.detail.date,
      value: live.live_date
        ? formatTourPeriod(live.live_date, null, lang)
        : formatTourPeriod(live.start_date, live.end_date, lang),
    },
    {
      label: text.detail.venue,
      value:
        !online && live.venue_url ? (
          <DetailLink href={live.venue_url}>{venue}</DetailLink>
        ) : (
          venue
        ),
    },
    ...(live.region && !isOnlineText(live.region)
      ? [
          {
            label: text.detail.region,
            value: (({ city, original }) => displayCity(city, original, lang))(
              splitRegion(live.region),
            ),
          },
        ]
      : []),
    ...(live.official_url
      ? [
          {
            label: text.detail.official,
            value: (
              <DetailLink href={live.official_url}>
                {siteLabel(live.official_url)}
              </DetailLink>
            ),
          },
        ]
      : []),
  ];

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-md flex-col gap-6",
        "tablet:max-w-2xl tablet:gap-8",
        // 여러 날 공연은 투어처럼 2단이라 투어 상세와 같은 폭, 하루 공연은 한 단계 좁게.
        days ? "pc:max-w-6xl" : "pc:max-w-4xl",
      )}
    >
      <DetailHeader
        lang={lang}
        type={live.type === "FESTIVAL" ? "festival" : "concert"}
        visitOrdinal={parseVisitOrdinal(live.metadata)}
        title={
          lang === "ja"
            ? live.title
            : lang === "en"
              ? live.title_en || live.title
              : live.title_ko || live.title
        }
        originalTitle={live.title}
        poster={
          heroImageUrl
            ? { src: heroImageUrl, alt: live.title, slug: live.slug ?? "" }
            : null
        }
        posterSize="lg"
        facts={facts}
        metadata={live.metadata}
      />

      {days ? (
        <TourOverview
          tour={{
            dates: days.dates,
            setlists:
              days.common.length > 0
                ? [
                    {
                      id: `${live.id}:common`,
                      label: null,
                      startsOn: days.dates[0].startDate,
                      endsOn: null,
                      entries: days.common,
                    },
                  ]
                : [],
          }}
          commonTitle={text.setlist.common}
        />
      ) : (
        live.setlist.length > 0 && (
          <section className="flex w-full flex-col gap-3">
            <SectionHeader
              title={text.setlist.live}
              meta={text.setlist.songCount(setlistSongCount(live.setlist))}
            />
            <Setlist entries={live.setlist} showHeading={false} dense />
          </section>
        )
      )}

      <DetailExtras lang={lang} metadata={live.metadata} images={extraImages} />
    </div>
  );
}
