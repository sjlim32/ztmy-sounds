"use client";

import { cn } from "@/lib/utils";
import { SCHEDULE_SHOWS } from "@/features/info/schedule";
import { performancePlace } from "@/data/tour-performances";
import { formatMonthDayWithWeekday } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";

/**
 * 일본어·영어 공연 안내 창의 투어 일정 — 한국어 일정표(TourScheduleTable, /info의 한국어
 * 데이터) 대신 공연표(data/tour-performances.ts)의 원어 이름으로 보여준다. 지난 공연은
 * 빼고(한국어 창의 collapsePast처럼) 다음(또는 오늘) 공연 줄을 강조한다.
 */
export function TourShowList({
  today,
  nextDate,
}: {
  today: string;
  nextDate: string;
}) {
  const { lang, t } = useI18n({ home: homeDict });
  const text = t.home.quickPanel;
  const shows = SCHEDULE_SHOWS.filter((show) => show.date >= nextDate);

  return (
    <table className="w-full text-sm">
      <tbody>
        {shows.map((show) => {
          const place = performancePlace(show, lang);
          const isNext = show.date === nextDate;
          return (
            <tr
              key={show.date}
              aria-current={isNext ? "date" : undefined}
              className={cn(
                "border-b border-white/5 align-baseline",
                isNext && "bg-ztmy-pink/15",
              )}
            >
              <td className="py-1.5 pr-2 font-mono whitespace-nowrap text-white/90">
                {formatMonthDayWithWeekday(show.date, lang)}
                <span className="block text-white/50">{show.time}</span>
              </td>
              <td className="py-1.5 pr-2 whitespace-nowrap text-white/70">
                {place.pref}
              </td>
              <td className="py-1.5 break-keep text-white">
                {place.venue}
                {isNext && (
                  <span className="bg-ztmy-pink rounded-tag ml-1.5 inline-block px-1.5 py-px align-middle text-xs font-bold text-white">
                    {nextDate === today ? text.todayRow : text.nextRow}
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
