"use client";

import { useEffect, useState } from "react";
import {
  getRemaining,
  getKstDayDiff,
  type Remaining,
} from "@/features/home/lib/countdown";
import { getEventEndDate, getEventStartDate, type Event } from "@/data/event";
import type { TourPerformanceItem } from "@/data/tour-performances";

// 공연 시작 후 이 시간(시간 단위)까지는 "당일" 취급, 그 이후엔 다음 공연(또는 전체 "종료")으로 전환.
export const DONE_AFTER_HOURS = 3;

// Countdown의 물풍선/달 위상 비주얼이 완전히 채워지기까지 걸리는 기간(일).
// WaterBalloon과 MoonPhase가 같은 기준으로 "얼마나 찼는지"를 계산하도록 공유합니다.
export const EMPTY_AT_DAYS = 100;

const DAY_MS = 86_400_000;

// "YYYY.MM.DD" → "YYYY-MM-DD"
function toIsoDate(date: string): string {
  return date.replace(/\./g, "-");
}

function startMs(isoDate: string, time: string): number {
  return Date.parse(`${isoDate}T${time}:00+09:00`);
}

/**
 * 이벤트의 공연 시작 시각(ms) 목록 — 투어는 공연 목록 그대로, 단일·다일 공연은
 * 첫날~마지막 날 매일 같은 시각(event.time).
 */
function getShowStarts(event: Event): number[] {
  if (event.performances && event.performances.length > 0) {
    return event.performances.map((perf) => startMs(perf.date, perf.time));
  }
  const first = startMs(toIsoDate(getEventStartDate(event)), event.time);
  const last = startMs(toIsoDate(getEventEndDate(event)), event.time);
  const starts: number[] = [];
  for (let ms = first; ms <= last; ms += DAY_MS) starts.push(ms);
  return starts;
}

export interface EventCountdown {
  /** 시작 전이면 다음 공연까지 남은 시간, 지났으면 지난 시간(isPast). */
  remaining: Remaining;
  /** 기준 공연 시작 시각 — 진행 중·예정이면 다음(또는 지금) 공연, 모두 끝났으면 마지막 공연. */
  targetMs: number;
  isEventDay: boolean;
  daysUntilEvent: number;
  /** 모든 공연이 시작 후 DONE_AFTER_HOURS시간을 넘겼다. */
  isDone: boolean;
  activePerformance?: TourPerformanceItem;
}

/**
 * 지금(nowMs) 기준 이벤트의 카운트다운 상태. 각 공연은 시작 후
 * DONE_AFTER_HOURS시간까지 "진행 중"이고, 그 뒤엔 다음 공연으로 넘어간다
 * (투어·다일 공연 공통). 모두 끝나면 마지막 공연일로부터 지난 시간을 센다.
 */
export function getEventCountdown(event: Event, nowMs: number): EventCountdown {
  const starts = getShowStarts(event);
  const doneAfterMs = DONE_AFTER_HOURS * 3_600_000;
  const activeIndex = starts.findIndex((ms) => nowMs < ms + doneAfterMs);
  const isDone = activeIndex === -1;
  const targetMs = isDone ? starts[starts.length - 1] : starts[activeIndex];
  const daysUntilEvent = getKstDayDiff(targetMs, nowMs);

  return {
    remaining: getRemaining(targetMs, nowMs),
    targetMs,
    isEventDay: daysUntilEvent === 0,
    daysUntilEvent,
    isDone,
    activePerformance: isDone ? undefined : event.performances?.[activeIndex],
  };
}

/**
 * 1초마다 바뀌는 지금 시각. 빌드된 HTML에선 null이고 마운트 후 채운다
 * (docs/CONVENTIONS.md "브라우저 API 기반 초기 상태"). 홈의 내한·원정
 * 카운트다운이 타이머 하나를 같이 쓴다 — 이벤트마다 타이머를 돌리면 홈 전체가
 * 1초에 그 수만큼 다시 그려진다.
 */
export function useNowEverySecond(): number | null {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const intervalId = setInterval(tick, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return nowMs;
}
