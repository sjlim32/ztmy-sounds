import { useI18n } from "@/i18n/I18nProvider";
import { timelineDict } from "@/i18n/dictionaries/timeline";
import { bucketEvents } from "@/features/zutopia/timeline/buckets";
import { showsByYear } from "@/features/zutopia/timeline/events";
import type { TimelineEvent } from "@/features/zutopia/timeline/events";
import { YearSummaryCard } from "./summary-cards";

/**
 * 연 단계 — 해마다 요약 카드 하나: 종류별 수, 대표 그림 4장(앨범 → 공연 → 곡),
 * 앨범·공연 이름(내가 간 공연이 있는 해는 마젠타 테두리). 누르면 그 해로 확대(월 단계).
 */
export function YearView({
  events,
  years,
  x,
  top,
  height,
  attendedCounts,
  onOpen,
}: {
  events: TimelineEvent[];
  years: string[];
  x: (date: string) => number;
  top: number;
  height: number;
  attendedCounts: ReadonlyMap<string, number>;
  onOpen: (midDate: string) => void;
}) {
  const t = useI18n({ timeline: timelineDict }).t.timeline;
  const buckets = new Map(
    bucketEvents(events, "year").map((bucket) => [bucket.key, bucket]),
  );
  const shows = showsByYear(events);
  return (
    <>
      {years.map((year) => {
        const left = x(`${year}-01-01`);
        const width = x(`${Number(year) + 1}-01-01`) - left;
        const list = buckets.get(year)?.events ?? [];
        return (
          <div
            key={year}
            className="absolute flex items-center px-2"
            style={{ left, width, top, height }}
          >
            {/* 그 해에 시작한 일정이 없어도 앞 해에서 넘어온 투어 공연일이 있으면 요약을 그린다. */}
            {list.length === 0 && !shows[year] ? (
              <p className="w-full text-center text-sm text-white/55">
                {t.noEvents}
              </p>
            ) : (
              <YearSummaryCard
                events={list}
                shows={shows[year] ?? 0}
                attended={list.some((event) => attendedCounts.has(event.id))}
                onOpen={() => onOpen(`${year}-07-01`)}
                className="max-h-full"
              />
            )}
          </div>
        );
      })}
    </>
  );
}
