import { useI18n } from "@/i18n/I18nProvider";
import { timelineDict } from "@/i18n/dictionaries/timeline";
import { cn } from "@/lib/utils";
import { FOCUS_RING } from "@/components/button-styles";
import {
  clusterThumbs,
  pickHighlights,
} from "@/features/zutopia/timeline/buckets";
import { type TimelineEvent } from "@/features/zutopia/timeline/events";
import { EventThumb } from "./EventThumb";
import {
  ATTENDED_CLASS,
  KIND_CARD_CLASS,
  KIND_DOT_CLASS,
  TAG_TEXT_CLASS,
  UPCOMING_CLASS,
} from "./kind-style";
import { KindCounts } from "./parts";

/**
 * 해 요약 카드(연 단계, PC·모바일 공용) — 맨 위 총 공연 횟수(공연일 수), 종류별
 * 수(공연은 투어·페스티벌·이벤트 하나당 1), 대표 그림 4장(앨범 → 공연 →
 * 곡), 앨범·공연 이름 4개까지. 내가 간 공연이 있는 해는 마젠타 테두리. 누르면
 * 그 해로 확대.
 */
export function YearSummaryCard({
  events,
  shows,
  attended,
  onOpen,
  className,
}: {
  events: TimelineEvent[];
  /**
   * 그 해 지난 현장 공연일 수(showsByYear) — 그 해에 시작한 일정만이 아니라 앞 해에
   * 시작해 넘어온 투어의 공연일도 들어가서 events로는 셀 수 없어 따로 받는다.
   */
  shows: number;
  attended: boolean;
  onOpen: () => void;
  className?: string;
}) {
  const t = useI18n({ timeline: timelineDict }).t.timeline;
  const [showsBefore, showsAfter] = t.totalShows.split("{n}");
  const highlights = pickHighlights(events, 4);
  const names = events.filter((event) => event.kind !== "song");
  return (
    <button
      type="button"
      onClick={onOpen}
      title={t.zoomYear}
      className={cn(
        "rounded-card shadow-card bg-raised flex w-full flex-col gap-3 overflow-hidden p-3 text-left transition-[filter] hover:brightness-125",
        FOCUS_RING,
        attended && ATTENDED_CLASS,
        className,
      )}
    >
      {/* 맨 위: 그 해 총 공연 횟수(현장 공연일 수, 통계와 같은 기준) */}
      {shows > 0 && (
        <span className="text-base font-semibold text-white">
          {showsBefore}
          <span className="text-ztmy-pink tabular-nums">{shows}</span>
          {showsAfter}
        </span>
      )}
      <KindCounts events={events} className="text-sm text-white/80" />
      <span className="grid grid-cols-2 gap-1.5">
        {highlights.map((event) => (
          <EventThumb
            key={event.id}
            src={event.imageUrl}
            displayWidth={160}
            className="aspect-square w-full"
          />
        ))}
      </span>
      {names.length > 0 && (
        <span className="flex flex-col gap-1">
          {names.slice(0, 4).map((event) => (
            <span
              key={event.id}
              className="flex min-w-0 items-start gap-1.5 text-sm leading-snug text-white/85"
            >
              <span
                aria-hidden
                className={cn(
                  "mt-1.5 size-2 shrink-0",
                  KIND_DOT_CLASS[event.kind],
                )}
              />
              <span className="min-w-0 break-words">{event.label}</span>
            </span>
          ))}
          {names.length > 4 && (
            <span className="text-sm text-white/50">
              {t.moreNames(names.length - 4)}
            </span>
          )}
        </span>
      )}
    </button>
  );
}

/**
 * 묶음 카드 겉(월 단계, PC·모바일 공용) — 그림(앨범이 있으면 앨범 커버 하나만,
 * 없으면 겹친 3장) + 이름 목록(한국어 진하게 + 일본어 병기, 분류·예정). 넘치면
 * shown개만 적고 '외 N개'.
 */
export function ClusterCard({
  events,
  shown = events.length,
  attended,
  onOpen,
  className,
  style,
}: {
  events: TimelineEvent[];
  shown?: number;
  attended: boolean;
  onOpen: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const t = useI18n({ timeline: timelineDict }).t.timeline;
  const thumbs = clusterThumbs(events);
  const first = thumbs[0];
  const hidden = events.length - shown;
  return (
    <button
      type="button"
      onClick={onOpen}
      title={t.zoomMonth}
      className={cn(
        "rounded-card shadow-card flex flex-col gap-1.5 p-1.5 text-left transition-[filter] hover:brightness-125",
        FOCUS_RING,
        KIND_CARD_CLASS[
          events.length === 1
            ? first.kind
            : first.kind === "live"
              ? "live"
              : "song"
        ],
        attended && ATTENDED_CLASS,
        events.every((event) => event.upcoming) && UPCOMING_CLASS,
        className,
      )}
      style={style}
    >
      <span className="flex">
        {thumbs.map((event, index) => (
          <EventThumb
            key={event.id}
            src={event.imageUrl}
            className={cn(
              "ring-background size-10 ring-2",
              index > 0 && "-ml-4",
            )}
          />
        ))}
      </span>
      <span className="flex flex-col gap-1">
        {events.slice(0, shown).map((event) => (
          <span key={event.id} className="flex min-w-0 items-start gap-1.5">
            <span
              aria-hidden
              className={cn(
                "mt-1.5 size-2 shrink-0",
                KIND_DOT_CLASS[event.kind],
              )}
            />
            <span className="min-w-0 text-sm leading-snug break-words">
              <span className="font-semibold text-white">{event.label}</span>
              {event.subLabel && (
                <span className="block text-white/60">{event.subLabel}</span>
              )}
              {event.tag && (
                <span className={cn("block", TAG_TEXT_CLASS[event.kind])}>
                  {event.tag}
                </span>
              )}
              {event.upcoming && (
                <span className="block text-white/60">{t.upcoming}</span>
              )}
            </span>
          </span>
        ))}
        {hidden > 0 && (
          <span className="text-sm text-white/55">{t.moreHidden(hidden)}</span>
        )}
      </span>
    </button>
  );
}
