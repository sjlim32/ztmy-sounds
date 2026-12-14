"use client";

import { useEffect, useId, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { SCHEDULE_DAYS } from "@/features/info/schedule";
import type { ScheduleStatus } from "@/features/info/lib/schedule-status";
import { isTicketScheduleOngoing } from "@/features/info/data/ticket-schedule";
import {
  getQuickPanelSummary,
  isTimetableSoon,
} from "@/features/home/lib/quick-panel-summary";
import { FOCUS_RING } from "@/components/button-styles";
import { CalendarIcon } from "@/components/icons/CalendarIcon";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";

const ConcertQuickPanelDialog = dynamic(
  () =>
    import("@/features/home/components/ConcertQuickPanelDialog").then(
      (module) => module.ConcertQuickPanelDialog,
    ),
  { ssr: false },
);

// 이 빌드가 공연 마지막 날이 끝나기 전에 만들어졌는지. 그렇다면 대부분의
// 방문에서 버튼이 뜰 테니, 지금 시각을 알기 전에도 같은 높이의 빈 자리를
// 잡아둬서 버튼이 뒤늦게 끼어들며 화면을 밀어내지 않게 한다. 공연이 끝난
// 뒤의 빌드는 자리를 안 잡는다(어차피 아무것도 안 뜬다).
const SCHEDULE_END_MS =
  Date.parse(`${SCHEDULE_DAYS[SCHEDULE_DAYS.length - 1]}T00:00:00+09:00`) +
  86_400_000;
const BUILT_BEFORE_SCHEDULE_END =
  Number(process.env.NEXT_PUBLIC_BUILD_TIME) < SCHEDULE_END_MS;

// 버튼 높이 — 두 줄(14px 글자, 줄 높이 20px ×2) + 위아래 여백 4px ×2 = 48px.
// 지금 시각을 알기 전의 빈 자리도 같은 높이로 잡는다.
const TRIGGER_HEIGHT = "min-h-12";

/**
 * 홈의 공연 안내 — 원정 공연 카드 아래에 붙는 버튼. 지금 가장 알아야 할 것
 * 하나(당일 일정 / 티켓 마감 / 다음 공연)를 두 줄로 보여준다(문구는
 * lib/quick-panel-summary.ts). 누르면 일정표와 링크 모음이 열린다 — 모바일은
 * 화면 아래에서 올라오는 시트, 태블릿 이상은 왼쪽 열 옆(오른쪽)에 뜨는 패널.
 * 공연이 끝나면 사라진다.
 *
 * status는 부모(HomeScreen)가 한 번만 구독해서 내려준다 — 모바일/태블릿
 * 이상 두 자리에 동시에 마운트되기 때문.
 */
export function ConcertQuickPanel({
  status,
  className,
}: {
  status: ScheduleStatus | null;
  className?: string;
}) {
  const { lang, t } = useI18n({ home: homeDict });
  const [isOpen, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    // 태블릿 이상 패널은 배경 막(모바일 전용)이 없어서, 버튼·패널 바깥을
    // 누르면 닫는다. 모바일 배경 막은 이 안(rootRef)에 있어 자체 onClick으로 닫힌다.
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  if (!status) {
    return BUILT_BEFORE_SCHEDULE_END ? (
      <div aria-hidden className={cn(TRIGGER_HEIGHT, className)} />
    ) : null;
  }
  // 공연이 끝난 뒤엔 아무것도 그리지 않는다.
  if (status.phase === "ended") return null;

  // 티켓 접수·굿즈 판매 일정은 /info(한국어 페이지)의 한국어 안내 데이터라 일본어·영어
  // 메인에선 요약에도 창에도 넣지 않는다 — 공연 날짜·장소·시간표만.
  const isKorean = lang === "ko";
  const summary = getQuickPanelSummary(
    status,
    isKorean ? {} : { rounds: [], goodsRounds: [] },
    t.home.quickPanel,
    lang,
  );
  const isToday = summary.tone === "today";
  const isTicket = summary.tone === "ticket";

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {isOpen && (
        <ConcertQuickPanelDialog
          panelId={panelId}
          status={status}
          isTimetableSoon={isTimetableSoon(status)}
          ticketOngoing={isKorean && isTicketScheduleOngoing(status.nowMs)}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      )}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => setOpen((open) => !open)}
        className={cn(
          "rounded-control flex w-full items-center gap-3 border px-3 py-1 text-left backdrop-blur-sm transition-colors",
          TRIGGER_HEIGHT,
          FOCUS_RING,
          isToday
            ? "border-ztmy-magenta/60 bg-ztmy-magenta/20 hover:bg-ztmy-magenta/30"
            : isTicket
              ? "border-ztmy-pink/45 hover:border-ztmy-pink/70 bg-black/40 hover:bg-black/55"
              : "border-white/10 bg-black/40 hover:border-white/30 hover:bg-black/55",
        )}
      >
        {isToday ? (
          <span className="bg-ztmy-magenta rounded-tag shrink-0 px-2 py-0.5 text-sm font-bold text-white">
            {t.home.quickPanel.todayBadge}
          </span>
        ) : (
          <CalendarIcon
            className={cn(
              "h-4 w-4 shrink-0",
              isTicket ? "text-ztmy-pink" : "text-white/70",
            )}
          />
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-semibold text-white">
            {summary.main}
          </span>
          {summary.sub && (
            <span className="truncate text-sm text-white/70">
              {summary.sub}
            </span>
          )}
        </span>
        <ChevronDownIcon
          className={cn(
            "h-3 w-3 shrink-0 text-white/60 transition-transform",
            // 모바일 시트는 위로, 태블릿 이상 패널은 오른쪽으로 열린다.
            isOpen ? "" : "rotate-180",
            isOpen ? "tablet:rotate-90" : "tablet:-rotate-90",
          )}
        />
      </button>
    </div>
  );
}
