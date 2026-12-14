import { useI18n } from "@/i18n/I18nProvider";
import { timelineDict } from "@/i18n/dictionaries/timeline";
import { cn } from "@/lib/utils";
import type { TimelineEvent } from "@/features/zutopia/timeline/events";
import { EventThumb } from "./EventThumb";
import {
  ATTENDED_CLASS,
  eventDateText,
  eventExtras,
  eventTitle,
  KIND_CARD_CLASS,
  KIND_DOT_CLASS,
  TAG_TEXT_CLASS,
  UPCOMING_CLASS,
} from "./kind-style";
import { TimelineItemLink } from "./TimelineItemLink";

export const DOT = 12;
/** 카드 글자 칸 최대 폭(max-w-[10rem]) — 줄바꿈 높이 어림에 쓴다. */
export const EVENT_TEXT_WIDTH = 160;

/** 축과 카드를 잇는 가는 세로선. 카드보다 먼저 그려 카드 밑에 깔린다. */
export function Stem({
  left,
  top,
  height,
}: {
  left: number;
  top: number;
  height: number;
}) {
  return (
    <div
      aria-hidden
      className="absolute w-px bg-white/20"
      style={{ left: left + DOT / 2 - 0.5, top, height }}
    />
  );
}

/** 축 위 종류별 점. */
export function Dot({
  kind,
  left,
  axisY,
}: {
  kind: TimelineEvent["kind"];
  left: number;
  axisY: number;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-background absolute z-10 border-2",
        KIND_DOT_CLASS[kind],
      )}
      style={{ left, top: axisY - DOT / 2, width: DOT, height: DOT }}
    />
  );
}

/** 일정 하나 카드(주 단계) — 커버·포스터 + 제목 + 날짜. */
export function EventCard({
  event,
  attended,
}: {
  event: TimelineEvent;
  attended: number;
}) {
  const t = useI18n({ timeline: timelineDict }).t.timeline;
  const album = event.kind === "album";
  const extras = eventExtras(event, t);
  return (
    <TimelineItemLink
      href={event.href}
      title={eventTitle(event, t)}
      className={cn(
        "rounded-card shadow-card flex items-center gap-2.5 p-1.5 pr-3 transition-[filter] hover:brightness-125",
        KIND_CARD_CLASS[event.kind],
        attended > 0 && ATTENDED_CLASS,
        event.upcoming && UPCOMING_CLASS,
      )}
    >
      <EventThumb
        src={event.imageUrl}
        className={album ? "size-14" : "size-10"}
      />
      <span className="flex max-w-[10rem] min-w-0 flex-col">
        {event.tag && (
          <span
            className={cn(
              "text-sm leading-tight break-words",
              TAG_TEXT_CLASS[event.kind],
            )}
          >
            {[event.tag, ...extras].join(" · ")}
          </span>
        )}
        <span className="text-sm leading-snug font-semibold break-words text-white">
          {event.label}
        </span>
        {event.subLabel && (
          <span className="text-sm leading-tight break-words text-white/60">
            {event.subLabel}
          </span>
        )}
        <span className="text-sm leading-tight break-words text-white/60">
          {[eventDateText(event), ...(event.tag ? [] : extras)].join(" · ")}
        </span>
      </span>
    </TimelineItemLink>
  );
}

/** 종류별 수 한 줄("● 곡 8 ■ 앨범 1 ■ 공연 일정 3"), 0인 종류는 뺀다. */
export function KindCounts({
  events,
  className,
}: {
  events: TimelineEvent[];
  className?: string;
}) {
  const t = useI18n({ timeline: timelineDict }).t.timeline;
  const counts = { song: 0, album: 0, live: 0 };
  // 공연도 하나당 1(투어·페스티벌·이벤트 하나 = 1) — 공연일 수("총 공연 N회")와
  // 헷갈리지 않게 "공연 일정"이라 부른다.
  for (const event of events) counts[event.kind] += 1;
  const items = (["song", "album", "live"] as const)
    .filter((kind) => counts[kind] > 0)
    .map((kind) => [kind, t.kindCount[kind]] as const);
  return (
    <span className={cn("flex flex-wrap gap-x-2.5 gap-y-0.5", className)}>
      {items.map(([kind, label]) => (
        <span key={kind} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn("size-2.5 shrink-0", KIND_DOT_CLASS[kind])}
          />
          {label} {counts[kind]}
        </span>
      ))}
    </span>
  );
}
