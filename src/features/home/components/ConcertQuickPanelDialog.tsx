"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { SCHEDULE_DAYS_LABEL, SCHEDULE_SHOWS } from "@/features/info/schedule";
import {
  getVenueNow,
  type ScheduleStatus,
} from "@/features/info/lib/schedule-status";
import { ScheduleTimeline } from "@/features/info/components/ScheduleTimeline";
import { TourScheduleTable } from "@/features/info/components/TourScheduleTable";
import { TicketRoundList } from "@/features/info/components/TicketRoundList";
import { GoodsRoundList } from "@/features/info/components/GoodsRoundList";
import { isGoodsScheduleOngoing } from "@/features/info/data/goods";
import { ConcertLinks } from "@/features/info/components/ConcertLinks";
import { TourShowList } from "@/features/home/components/TourShowList";
import { eventText, originEvent } from "@/data/event";
import { performancePlace } from "@/data/tour-performances";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";
import { formatMonthDayWithWeekday } from "@/i18n/format";
import {
  FOCUS_RING,
  GHOST_ICON_BUTTON_CLASS,
  LINK_BUTTON_CLASS,
} from "@/components/button-styles";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { ExternalLinkIcon } from "@/components/icons/ExternalLinkIcon";

// 태블릿 이상 패널 — 버튼 아래끝에서 위로 자라므로, 화면 위쪽 가장자리에서
// 이만큼(px)은 띄운다.
const PANEL_TOP_GAP = 16;
const PANEL_MAX_VIEWPORT_RATIO = 0.7;
const TABLET_QUERY = "(min-width: 50rem)";
// 패널 스크롤 영역의 위 여백(py-3) — 펼친 내용을 맨 위로 올릴 때 이만큼 띄운다.
const PANEL_SCROLL_PADDING = 12;

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

/**
 * 태블릿 이상 패널은 버튼 아래끝에 맞춰 위로 자라서, 높이를 화면 비율로만
 * 막으면 버튼이 화면 위쪽에 있을 때 패널 윗부분이 화면 밖으로 나가 그 안을
 * 스크롤해도 볼 수 없다. 버튼 아래끝 ~ 화면 위 가장자리(PANEL_TOP_GAP)까지로
 * 높이를 한 번 더 막는다. 모바일 시트는 클래스(max-h-[85dvh])를 그대로 쓴다.
 */
function useFitAboveAnchor(panelRef: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const anchor = panel?.parentElement;
    if (!panel || !anchor) return;
    const media = window.matchMedia(TABLET_QUERY);
    const fit = () => {
      if (!media.matches) {
        panel.style.maxHeight = "";
        return;
      }
      const room = anchor.getBoundingClientRect().bottom - PANEL_TOP_GAP;
      panel.style.maxHeight = `${Math.min(window.innerHeight * PANEL_MAX_VIEWPORT_RATIO, room)}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    media.addEventListener("change", fit);
    return () => {
      window.removeEventListener("resize", fit);
      media.removeEventListener("change", fit);
    };
  }, [panelRef]);
}

/**
 * 공연 안내 다이얼로그 본문 — 버튼을 눌러 열 때만 동적 로드되어
 * 홈(`/`) 초기 JS 번들에서 일정표·시간표·링크 컴포넌트를 덜어낸다.
 * 열리면 닫기 버튼으로 포커스를 옮긴다(키보드·스크린리더 사용자가 창이 열린
 * 것을 알 수 있게). 닫힐 때 버튼으로 돌려놓는 건 onClose를 넘기는 쪽 몫.
 */
export function ConcertQuickPanelDialog({
  panelId,
  status,
  isTimetableSoon,
  ticketOngoing,
  onClose,
}: {
  panelId: string;
  status: Extract<ScheduleStatus, { phase: "before" | "today" }>;
  isTimetableSoon: boolean;
  ticketOngoing: boolean;
  onClose: () => void;
}) {
  const { lang, t } = useI18n({ home: homeDict });
  const text = t.home.quickPanel;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useFitAboveAnchor(panelRef);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn("fixed inset-0 z-40 bg-black/60", "tablet:hidden")}
      />
      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-label={text.title}
        className={cn(
          "bg-background/95 rounded-t-card fixed inset-x-0 bottom-0 z-40 flex max-h-[85dvh] flex-col border-t border-white/15 pb-4 backdrop-blur-md",
          // 태블릿 이상: 왼쪽 열을 가리지 않게 버튼 오른쪽으로, 버튼 아래끝에 맞춰 위로 자란다.
          "tablet:absolute tablet:inset-x-auto tablet:bottom-0 tablet:left-full tablet:ml-3 tablet:w-104 tablet:max-h-[70dvh] tablet:rounded-card tablet:border tablet:pb-0",
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <h2 className="font-bold">
            {text.title}
            <span className="ml-2 text-sm font-normal text-white/60">
              {lang === "ko"
                ? SCHEDULE_DAYS_LABEL
                : eventText(originEvent, lang).dateDisplay}
            </span>
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label={t.common.close}
            onClick={onClose}
            className={cn(GHOST_ICON_BUTTON_CLASS, "h-8 w-8")}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* overscroll-contain: 패널 끝까지 스크롤한 뒤에도 뒤 화면이 따라 움직이지 않게. */}
        <div
          data-panel-scroll
          className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-3 py-3"
        >
          <PanelBody
            status={status}
            isTimetableSoon={isTimetableSoon}
            ticketOngoing={ticketOngoing}
          />
          <div className="border-t border-white/10 px-1 pt-3">
            {/* 링크 모음은 /info(한국어 페이지) 안내라, 다른 언어는 공식 투어 페이지 하나만. */}
            {lang === "ko" ? (
              <ConcertLinks />
            ) : (
              <a
                href={originEvent.tourUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(LINK_BUTTON_CLASS, "text-sm")}
              >
                {text.officialTour}
                <ExternalLinkIcon className="h-3.5 w-3.5 opacity-60" />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * 패널 본문 — 시기에 따라 보여주는 것이 바뀐다.
 * - 다음 공연이 SHOW_TIMETABLE_WITHIN_DAYS일 이내(당일 포함): 그 공연의 당일
 *   시간표를 맨 위에(당일이면 지금 진행 중인 일정 강조).
 * - 티켓 접수가 아직 진행 중(입금 기간까지): 티켓 접수 일정(진행 중 회차 강조),
 *   투어 일정표는 접어 둔다.
 * - 굿즈 판매가 아직 끝나지 않았으면: 굿즈 판매 일정(티켓 다음, 투어 일정표 앞).
 * - 접수가 모두 끝나면: 투어 일정표를 항상 펼쳐 두고 다음 공연 줄을 강조.
 */
function PanelBody({
  status,
  isTimetableSoon,
  ticketOngoing,
}: {
  status: Extract<ScheduleStatus, { phase: "before" | "today" }>;
  isTimetableSoon: boolean;
  ticketOngoing: boolean;
}) {
  const { lang, t } = useI18n({ home: homeDict });
  const text = t.home.quickPanel;
  const tableId = useId();
  const [isTableOpen, setTableOpen] = useState(false);
  const tableToggleRef = useRef<HTMLButtonElement>(null);

  // 접힌 투어 일정표를 펼치면 표가 패널 아래쪽(화면 밖)에서 열려 눌러도
  // 아무 일 없는 것처럼 보인다 — 펼침 버튼을 패널 스크롤 영역 맨 위로 올려
  // 표가 바로 이어 보이게 한다. scrollIntoView는 body까지 스크롤할 수 있어서
  // (body는 스크롤되면 안 된다 — docs/RULES.md) 스크롤 영역만 직접 움직인다.
  useEffect(() => {
    const toggle = tableToggleRef.current;
    if (!isTableOpen || !toggle) return;
    const container = toggle.closest<HTMLElement>("[data-panel-scroll]");
    if (!container) return;
    const offset =
      toggle.getBoundingClientRect().top -
      container.getBoundingClientRect().top;
    container.scrollTo({
      top: container.scrollTop + offset - PANEL_SCROLL_PADDING,
      behavior: scrollBehavior(),
    });
  }, [isTableOpen]);
  const nextShow = SCHEDULE_SHOWS[status.showIndex];
  const venueToday = getVenueNow(status.nowMs).date;
  // 일정표: 한국어는 /info와 같은 표, 다른 언어는 원어 이름 목록(TourShowList).
  const table =
    lang === "ko" ? (
      <TourScheduleTable
        today={venueToday}
        nextDate={nextShow.date}
        collapsePast
      />
    ) : (
      <TourShowList today={venueToday} nextDate={nextShow.date} />
    );

  return (
    <>
      {isTimetableSoon && (
        <PanelSection
          title={
            status.phase === "today" ? text.timetableToday : text.timetableNext
          }
          meta={`${status.phase === "today" ? "D-DAY" : `D-${status.daysUntil}`} · ${formatMonthDayWithWeekday(nextShow.date, lang)} ${performancePlace(nextShow, lang).venue ?? ""}`}
        >
          <ScheduleTimeline
            status={status}
            text={lang === "ko" ? undefined : text}
          />
          <ul className="flex flex-col gap-0.5 px-1 text-xs text-white/60">
            {text.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </PanelSection>
      )}

      {ticketOngoing && !isTimetableSoon && (
        <PanelSection title={text.tickets}>
          <TicketRoundList nowMs={status.nowMs} />
        </PanelSection>
      )}

      {lang === "ko" && isGoodsScheduleOngoing(status.nowMs) && (
        <PanelSection title={text.goods}>
          <GoodsRoundList nowMs={status.nowMs} />
        </PanelSection>
      )}

      {ticketOngoing && !isTimetableSoon ? (
        <div className="flex flex-col gap-2">
          <button
            ref={tableToggleRef}
            type="button"
            aria-expanded={isTableOpen}
            aria-controls={tableId}
            onClick={() => setTableOpen((open) => !open)}
            className={cn(
              "text-ztmy-pink rounded-control flex items-center justify-center gap-1 border border-white/15 px-3 py-1.5 text-sm font-bold transition-colors hover:border-white/40",
              FOCUS_RING,
            )}
          >
            {text.tableToggle(isTableOpen)}
            <ChevronDownIcon
              className={cn(
                "h-3 w-3 transition-transform",
                isTableOpen && "rotate-180",
              )}
            />
          </button>
          {isTableOpen && (
            <div id={tableId} className="px-1">
              {table}
            </div>
          )}
        </div>
      ) : (
        <PanelSection title={text.tourSchedule}>
          <div className="px-1">{table}</div>
        </PanelSection>
      )}
    </>
  );
}

function PanelSection({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex flex-wrap items-baseline gap-x-2 px-1 text-sm font-bold text-white">
        {title}
        {meta && (
          <span className="text-xs font-normal text-white/60">{meta}</span>
        )}
      </h3>
      {children}
    </section>
  );
}
