import {
  SCHEDULE_KIND_LABEL,
  SCHEDULE_SHOWS,
  type ScheduleItem,
  type ScheduleShow,
} from "@/features/info/schedule";
import type { ScheduleStatus } from "@/features/info/lib/schedule-status";
import {
  TICKET_PRESALE_SCHEDULE,
  getDaysRemaining,
  getTicketRoundState,
  type TicketScheduleRound,
} from "@/features/info/data/ticket-schedule";
import {
  GOODS_SALE_SCHEDULE,
  getGoodsRoundState,
  type GoodsSaleRound,
} from "@/features/info/data/goods";

// 다음 공연까지 이 날수 이내면 버튼에 D-day를, 패널 맨 위엔 그 공연의 당일 시간표를 보여준다.
export const SHOW_TIMETABLE_WITHIN_DAYS = 3;

type ActiveStatus = Extract<ScheduleStatus, { phase: "before" | "today" }>;

export function isTimetableSoon(status: ActiveStatus): boolean {
  return (
    status.phase === "today" || status.daysUntil <= SHOW_TIMETABLE_WITHIN_DAYS
  );
}

/** today: 공연 당일, ticket: 지금 해야 할 일(티켓 접수·입금, 굿즈 주문 마감)이 있음. */
export type QuickPanelTone = "today" | "ticket" | "default";

export interface QuickPanelSummary {
  tone: QuickPanelTone;
  main: string;
  sub?: string;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "1/15(금)" — 투어 공연은 표시용 라벨을, 단일·다일 공연은 날짜에서 만든다. */
function formatShowDate(show: ScheduleShow): string {
  if (show.datesLabel) return show.datesLabel;
  const [year, month, day] = show.date.split("-").map(Number);
  const weekday =
    WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${month}/${day}(${weekday})`;
}

function joinParts(...parts: (string | undefined)[]): string | undefined {
  const text = parts.filter(Boolean).join(" · ");
  return text || undefined;
}

// "1/15(금) 히로시마"
function showWhen(show: ScheduleShow): string {
  return [formatShowDate(show), show.pref].filter(Boolean).join(" ");
}

// "히로시마 문화학원 HBG 홀 · 18:00 개연"
function showDetail(show: ScheduleShow): string | undefined {
  return joinParts(show.venue, `${show.time} 개연`);
}

// "개장 (OPEN)" → "개장". 집합 일정은 라벨이 구역 이름뿐이라 종류를 앞에 붙인다.
function shortLabel(item: ScheduleItem): string {
  const label = item.label.replace(/\s*\([^)]*\)$/, "");
  return item.kind === "gather"
    ? `${SCHEDULE_KIND_LABEL.gather} ${label}`
    : label;
}

function getTodaySummary(
  status: Extract<ScheduleStatus, { phase: "today" }>,
  shows: ScheduleShow[],
): QuickPanelSummary {
  const show = shows[status.showIndex];
  const place = show.venue ?? show.pref;
  // 같은 시각에 겹친 일정은 뒤에 적힌 쪽을 대표로 보여준다.
  const nowItem = status.items[status.states.lastIndexOf("now")];
  const nextItem =
    status.nextIndex === null ? undefined : status.items[status.nextIndex];

  // 일정이 모두 시작됐으면(개연 이후) "지금 개연"이 자정까지 남지 않게 공연이
  // 시작됐다고만 알리고, 둘째 줄엔 그다음 공연을 보여준다.
  if (!nextItem) {
    const last = status.items[status.items.length - 1];
    const nextShow = shows[status.showIndex + 1];
    return {
      tone: "today",
      main: `공연 시작 · ${last.start} ${shortLabel(last)}`,
      sub: nextShow
        ? `다음 공연 ${showWhen(nextShow)}`
        : shows.length > 1
          ? "투어 마지막 공연"
          : place,
    };
  }

  const next = `${nextItem.start} ${shortLabel(nextItem)}`;
  return nowItem
    ? {
        tone: "today",
        main: `지금 ${shortLabel(nowItem)}`,
        sub: joinParts(`다음 ${next}`, place),
      }
    : { tone: "today", main: `다음 ${next}`, sub: place };
}

type MilestoneKind =
  | "applyStart"
  | "applyEnd"
  | "paymentStart"
  | "paymentEnd"
  | "goodsStart"
  | "goodsEnd";

const MILESTONE_TEXT: Record<
  MilestoneKind,
  { title: string; today: string; actionable: boolean; deadline: boolean }
> = {
  applyStart: {
    title: "티켓 접수 시작",
    today: "티켓 접수 오늘 시작",
    actionable: false,
    deadline: false,
  },
  applyEnd: {
    title: "티켓 접수 마감",
    today: "티켓 접수 오늘 마감",
    actionable: true,
    deadline: true,
  },
  paymentStart: {
    title: "당락 발표",
    today: "오늘 당락 발표",
    actionable: false,
    deadline: false,
  },
  paymentEnd: {
    title: "입금 마감",
    today: "입금 오늘 마감",
    actionable: true,
    deadline: true,
  },
  goodsStart: {
    title: "굿즈 판매 시작",
    today: "굿즈 판매 오늘 시작",
    actionable: false,
    deadline: false,
  },
  goodsEnd: {
    title: "굿즈 주문 마감",
    today: "굿즈 주문 오늘 마감",
    actionable: true,
    deadline: true,
  },
};

interface Milestone {
  /** 회차 이름 — 버튼 둘째 줄 앞 */
  name: string;
  kind: MilestoneKind;
  atIso: string;
  /** "12/6(일) 23:59" — 회차 라벨("시작 ~ 끝")에서 그 시점 쪽 절반 */
  atLabel: string;
}

function labelHalf(label: string, half: 0 | 1): string {
  return label.split("~")[half]?.trim() ?? label;
}

/** 끝나지 않은 회차마다 다음에 올 일(접수 시작·접수 마감·당락 발표·입금 마감) 하나. */
function getTicketMilestones(
  rounds: TicketScheduleRound[],
  nowMs: number,
): Milestone[] {
  return rounds.flatMap((round): Milestone[] => {
    const name = round.name;
    switch (getTicketRoundState(round, nowMs)) {
      case "upcoming":
        return [
          {
            name,
            kind: "applyStart",
            atIso: round.applyStart,
            atLabel: labelHalf(round.applyLabel, 0),
          },
        ];
      case "applying":
        return [
          {
            name,
            kind: "applyEnd",
            atIso: round.applyEnd,
            atLabel: labelHalf(round.applyLabel, 1),
          },
        ];
      case "drawing":
        return [
          {
            name,
            kind: "paymentStart",
            atIso: round.paymentStart,
            atLabel: labelHalf(round.paymentLabel, 0),
          },
        ];
      case "payment":
        return [
          {
            name,
            kind: "paymentEnd",
            atIso: round.paymentEnd,
            atLabel: labelHalf(round.paymentLabel, 1),
          },
        ];
      case "ended":
        return [];
    }
  });
}

/**
 * 직접 온라인 주문해야 하는 굿즈 회차(link가 있는 회차)의 다음 일 — 판매 시작
 * 전엔 시작, 판매 중이고 끝이 정해져 있으면 주문 마감. 회장 판매·재고 판매처럼
 * 링크 없는 회차나 시작이 정해지지 않은(순차 공지) 회차는 잡지 않는다.
 */
function getGoodsMilestones(
  rounds: GoodsSaleRound[],
  nowMs: number,
): Milestone[] {
  return rounds.flatMap((round): Milestone[] => {
    if (!round.link) return [];
    const name = round.shortName ?? round.name;
    const state = getGoodsRoundState(round, nowMs);
    if (state === "upcoming" && round.start) {
      return [
        {
          name,
          kind: "goodsStart",
          atIso: round.start,
          atLabel: labelHalf(round.periodLabel, 0),
        },
      ];
    }
    if (state === "open" && round.end) {
      return [
        {
          name,
          kind: "goodsEnd",
          atIso: round.end,
          atLabel: labelHalf(round.periodLabel, 1),
        },
      ];
    }
    return [];
  });
}

/** 가장 이른 일을 대표로, 같은 무리(해야 할 일 / 기다리는 일)의 나머지는 "외 N건"으로. */
function getMilestoneSummary(
  milestones: Milestone[],
  nowMs: number,
  tone: QuickPanelTone,
): QuickPanelSummary {
  const [first, ...rest] = [...milestones].sort(
    (a, b) => Date.parse(a.atIso) - Date.parse(b.atIso),
  );
  const text = MILESTONE_TEXT[first.kind];
  const days = getDaysRemaining(first.atIso, nowMs);
  const title = days === 0 ? text.today : `${text.title} D-${days}`;
  return {
    tone,
    main: rest.length > 0 ? `${title} · 외 ${rest.length}건` : title,
    sub: `${first.name} · ${first.atLabel}${text.deadline ? "까지" : ""}`,
  };
}

/**
 * 홈 공연 안내 버튼의 두 줄 문구 — 지금 가장 알아야 할 것 하나를 고른다.
 * 1. 공연 당일: 지금/다음 일정(개연 후엔 공연 시작 + 다음 공연)
 * 2. 지금 해야 할 일(티켓 접수·입금 마감, 굿즈 주문 마감): 가장 이른 마감
 * 3. 다음 공연이 SHOW_TIMETABLE_WITHIN_DAYS일 이내: D-day와 공연장
 * 4. 기다리는 일(티켓 접수 시작·당락 발표, 굿즈 판매 시작): 가장 이른 것
 * 5. 그 밖: 다음 공연 날짜·도시와 공연장
 * 투어 이름은 바로 위 공연 카드가 이미 보여줘서 넣지 않는다.
 */
export function getQuickPanelSummary(
  status: ActiveStatus,
  {
    shows = SCHEDULE_SHOWS,
    rounds = TICKET_PRESALE_SCHEDULE,
    goodsRounds = GOODS_SALE_SCHEDULE,
  }: {
    shows?: ScheduleShow[];
    rounds?: TicketScheduleRound[];
    goodsRounds?: GoodsSaleRound[];
  } = {},
): QuickPanelSummary {
  if (status.phase === "today") return getTodaySummary(status, shows);

  const show = shows[status.showIndex];
  const milestones = [
    ...getTicketMilestones(rounds, status.nowMs),
    ...getGoodsMilestones(goodsRounds, status.nowMs),
  ];
  const actionable = milestones.filter(
    (milestone) => MILESTONE_TEXT[milestone.kind].actionable,
  );
  if (actionable.length > 0) {
    return getMilestoneSummary(actionable, status.nowMs, "ticket");
  }

  if (isTimetableSoon(status)) {
    const when =
      status.daysUntil === 1 ? "내일 공연" : `다음 공연 D-${status.daysUntil}`;
    return {
      tone: "default",
      main: `${when} · ${showWhen(show)}`,
      sub: showDetail(show),
    };
  }

  if (milestones.length > 0) {
    return getMilestoneSummary(milestones, status.nowMs, "default");
  }

  return {
    tone: "default",
    main: `다음 공연 · ${showWhen(show)}`,
    sub: showDetail(show),
  };
}
