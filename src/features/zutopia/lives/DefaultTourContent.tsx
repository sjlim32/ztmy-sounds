import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";
import { countTourShows } from "@/features/zutopia/lives/tour-shows";
import { formatTourPeriod } from "@/features/zutopia/lives/tour-period";
import { TourOverview } from "@/features/zutopia/lives/TourOverview";
import {
  DetailExtras,
  DetailHeader,
} from "@/features/zutopia/lives/DetailHeader";
import type { TourDetail } from "@/features/zutopia/lives/types";
import { parseVisitOrdinal } from "@/features/zutopia/lives/visit";

/**
 * 투어(콘서트) 상세 페이지 — 공연 상세(DefaultLiveContent)와 같은 뼈대: 공용 머리
 * (DetailHeader — 포스터·종류·특별 정보·제목, 정보 카드에 기간·공연 횟수·음원/X 링크) 아래에
 * 목록-상세 2단(TourOverview: 왼쪽 공연 일정 고르는 목록, 오른쪽 투어 세트리스트 또는 그날
 * 세트리스트), 맨 아래 "공연 정보"(DetailExtras — Variation·추가 이미지, 둘 다 없으면 없음).
 * 아직 공연일 데이터가 없는 투어(dates가 빈 배열)는 안내 문구만 — DB에는 투어만 먼저
 * 등록하고 개별 공연일은 나중에 채우는 흐름이다.
 */
export function DefaultTourContent({
  tour,
  lang,
}: {
  tour: TourDetail;
  lang: Lang;
}) {
  const text = getDictionary(lang).lives;
  const held = tour.dates.filter((date) => !date.canceled);
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-md flex-col gap-6",
        "tablet:max-w-2xl tablet:gap-8",
        // PC는 목록(최대 1440px)에서 들어왔을 때 폭이 확 줄어 보이지 않게 한 단계 넓힌다.
        "pc:max-w-6xl",
      )}
    >
      <DetailHeader
        lang={lang}
        type="tour"
        visitOrdinal={parseVisitOrdinal(tour.metadata)}
        title={
          lang === "ja"
            ? tour.title
            : lang === "en"
              ? tour.title_en || tour.title
              : tour.title_ko || tour.title
        }
        originalTitle={tour.title}
        poster={
          tour.poster_image_url
            ? {
                src: tour.poster_image_url,
                alt: tour.title,
                slug: tour.slug ?? "",
              }
            : null
        }
        facts={[
          {
            label: text.detail.period,
            value: formatTourPeriod(tour.start_date, tour.end_date, lang),
          },
          ...(held.length > 0
            ? [
                {
                  label: text.detail.shows,
                  value: text.detail.showCount(countTourShows(held)),
                },
              ]
            : []),
        ]}
        metadata={tour.metadata}
      />

      <TourOverview tour={tour} />

      <DetailExtras
        lang={lang}
        metadata={tour.metadata}
        images={(tour.additional_image_urls ?? []).map((url, i) => ({
          src: url,
          alt: text.detail.extraAlt(tour.title, i + 1),
        }))}
      />
    </div>
  );
}
