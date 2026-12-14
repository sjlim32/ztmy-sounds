import { TicketStrip } from "@/components/TicketStrip";
import { formatMonthDay } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { livesDict } from "@/i18n/dictionaries/lives";
import { commonDict } from "@/i18n/dictionaries/common";
import type { Lang } from "@/i18n/locales";
import { displayCity } from "@/features/zutopia/lives/region";
import {
  formatDayShow,
  localizeShowLabel,
} from "@/features/zutopia/lives/shows";
import { splitParenSuffix } from "@/lib/split-paren-suffix";
import { venueText } from "@/features/zutopia/place-names";
import { formatTourPeriod } from "@/features/zutopia/lives/tour-period";
import { versionSpan } from "@/features/zutopia/lives/tour-versions";
import type { TourDateEntry } from "@/features/zutopia/lives/types";

/** 날짜·기간 앞에 붙는 연도 — ko "2023년 ", ja "2023年", en은 앞에 연도를 두지 않는다. */
function yearPrefix(year: string, lang: Lang): string {
  // 영어는 연도가 뒤에 붙는 꼴(Apr 20, 2023)이라 앞에 두지 않는다.
  if (lang === "en") return "";
  return commonDict[lang].withYear(Number(year), "");
}

/** 모바일은 연도를 빼 한 줄에 들어가게(연도는 위 머리의 기간에 있다). */
function YearOnWide({ year, lang }: { year: string; lang: Lang }) {
  const prefix = yearPrefix(year, lang);
  return prefix ? <span className="tablet:inline hidden">{prefix}</span> : null;
}

/**
 * 고른 공연일 세트리스트 카드의 티켓 — 날짜(요일, 아래 DAY/회차·개장/시작 시각) · 도시
 * (아래 원어) · 공연장(한국어 이름, 아래 원어).
 */
export function TourDateTicket({ date }: { date: TourDateEntry }) {
  const { lang, t } = useI18n({ lives: livesDict });
  const text = t.lives;
  const times = [
    date.openTime && text.tour.openTime(date.openTime),
    date.startTime && text.tour.startTime(date.startTime),
  ]
    .filter(Boolean)
    .join(" · ");
  // live_venue는 "日本武道館 (일본무도관)" — 일정 목록처럼 한국어 이름을 크게.
  // 일본어·영어는 원어 이름 하나만.
  const { main, suffix } = splitParenSuffix(date.venue);
  const venue = venueText(date.venue, lang);
  const city = displayCity(date.city, date.cityOriginal, lang);
  return (
    <TicketStrip
      cells={[
        {
          label: text.detail.date,
          value: (
            <>
              <YearOnWide year={date.startDate.slice(0, 4)} lang={lang} />
              {formatMonthDay(date.startDate, lang, { weekday: true })}
            </>
          ),
          sub: [
            formatDayShow(
              date.dayNumber,
              localizeShowLabel(date.showLabel, lang),
            ),
            times,
          ]
            .filter(Boolean)
            .join(" · "),
        },
        {
          label: text.tour.city,
          value: city,
          sub: lang === "ko" ? date.cityOriginal : null,
        },
        {
          label: text.tour.venue,
          value: venue,
          title: venue,
          sub: lang === "ko" && suffix ? main : null,
        },
      ]}
    />
  );
}

/**
 * 공통 셋리(판 하나 또는 고른 판) 카드의 티켓 — 그 판을 따른 공연일의 기간 · 공연 횟수 ·
 * 거친 도시(날짜 순서대로, 아래 "n개 도시"). 값은 tour-versions.ts versionSpan. 해가 같으면
 * 모바일은 연도를 뺀다. 공연일이 없으면(모두 취소 등) 그리지 않는다.
 */
export function TourSpanTicket({ dates }: { dates: TourDateEntry[] }) {
  const { lang, t } = useI18n({ lives: livesDict });
  const text = t.lives;
  const span = versionSpan(dates, lang);
  if (!span) return null;
  const year = span.start.slice(0, 4);
  const period = formatTourPeriod(span.start, span.end, lang);
  const prefix = yearPrefix(year, lang);
  const sameYear = span.end.slice(0, 4) === year;
  const cities = span.cities.join(" · ");
  return (
    <TicketStrip
      cells={[
        {
          label: text.detail.period,
          value:
            sameYear && prefix && period.startsWith(prefix) ? (
              <>
                <YearOnWide year={year} lang={lang} />
                {period.slice(prefix.length)}
              </>
            ) : (
              period
            ),
        },
        { label: text.detail.shows, value: text.detail.showCount(span.shows) },
        {
          label: text.detail.region,
          value: cities,
          title: cities,
          sub:
            span.cities.length > 1
              ? text.tour.cities(span.cities.length)
              : null,
        },
      ]}
    />
  );
}
