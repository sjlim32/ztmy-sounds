"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { visitEvent, originEvent, type Event } from "@/data/event";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";
import { localizedHref } from "@/i18n/locales";
import { Header } from "@/features/home/components/Header";
import { LangSwitcher } from "@/components/LangSwitcher";
import { NextEventCard } from "@/features/home/components/NextEventCard";
import { MainNavLink } from "@/features/home/components/MainNavLink";
import { ConcertQuickPanel } from "@/features/home/components/ConcertQuickPanel";
import {
  PracticeShortcuts,
  type PracticeSong,
} from "@/features/home/components/PracticeShortcuts";
import { useScheduleStatus } from "@/features/info/lib/use-schedule-status";
import { MicIcon } from "@/components/icons/MicIcon";
import { InfoIcon } from "@/components/icons/InfoIcon";
import { FlagIcon } from "@/components/icons/FlagIcon";
import { CalendarIcon } from "@/components/icons/CalendarIcon";
import {
  getEventCountdown,
  useNowEverySecond,
  type EventCountdown,
} from "@/features/home/lib/event-countdown";

// 모바일 세로 목록과 태블릿 이상 오른쪽 메뉴가 같은 목록을 쓴다. 이름은 사전 home.nav,
// 주소는 언어판이 있는 곳(ZUTOPIA)만 그 언어로 — 가이드·슬램·공연 정보는 한국어 페이지.
const NAV_LINKS = [
  {
    id: "guide",
    href: "/guide",
    eyebrow: "Call Guide",
    icon: MicIcon,
    accent: "purple",
  },
  {
    id: "slam",
    href: "/slam",
    eyebrow: "Slam",
    icon: FlagIcon,
    accent: "magenta",
  },
  {
    id: "info",
    href: "/info",
    eyebrow: "Info",
    icon: InfoIcon,
    accent: "pink",
  },
  {
    id: "zutopia",
    href: "/zutopia",
    eyebrow: "Zutopia",
    icon: CalendarIcon,
    accent: "sun",
  },
] as const;

// 태블릿 이상에서 처음 진입했을 때 내한/원정 중 어느 쪽을 펼쳐둘지 고르는
// 기준 — 남은 시간이 더 짧은(더 임박한) 쪽. 이미 종료(isDone)된 쪽은 아무리
// remaining이 작아도 후보에서 제외해 Infinity 취급합니다(둘 다 종료라면
// 그때만 내한을 기본값으로).
//
// Date.now()에 의존하는 값이라 useState의 초기값으로 직접 쓰지 않습니다 —
// 이 사이트는 output:export라 HTML이 빌드 시점에 고정되는데, 빌드 이후
// 시간이 지나 isDone 여부가 뒤바뀐 채로 클라이언트가 하이드레이션하면
// 서버(빌드 시점) 렌더와 클라이언트 렌더가 달라져 hydration mismatch가
// 납니다. 그래서 초기값은 시간과 무관한 고정값(visitEvent)으로 두고,
// mount 이후 effect에서만 이 함수로 보정합니다.
function getInitialTabletOpenAccent(): Event["accent"] {
  const now = Date.now();
  const urgency = (event: Event) => {
    const countdown = getEventCountdown(event, now);
    return countdown.isDone ? Infinity : countdown.targetMs - now;
  };
  return urgency(visitEvent) <= urgency(originEvent)
    ? visitEvent.accent
    : originEvent.accent;
}

// 첫 시각을 알기 전(빌드된 HTML·마운트 직후)의 카운트다운 — 자리만 잡는다.
const NOT_READY: Omit<EventCountdown, "remaining" | "targetMs"> & {
  remaining: null;
} = {
  remaining: null,
  isEventDay: false,
  daysUntilEvent: 0,
  isDone: false,
};

export function HomeScreen({
  practiceSongs,
}: {
  practiceSongs: PracticeSong[];
}) {
  const { lang, t } = useI18n({ home: homeDict });
  const navLinks = NAV_LINKS.map(({ id, href, ...link }) => ({
    ...link,
    href: localizedHref(href, lang),
    label: t.home.nav[id],
  }));
  // 모바일/데스크톱용으로 NextEventCard가 아래에서 여러 번 렌더링되는데(같은
  // 이벤트가 모바일 영역과 태블릿 이상 영역에 동시에 마운트될 수 있음), 1초
  // 타이머 하나(useNowEverySecond)로 이벤트마다 한 번만 계산해서 내려줍니다.
  // NextEventCard가 각자 자기 이벤트의 Countdown도 안에서 함께 렌더링합니다.
  const nowMs = useNowEverySecond();
  const visit =
    nowMs === null ? NOT_READY : getEventCountdown(visitEvent, nowMs);
  const origin =
    nowMs === null ? NOT_READY : getEventCountdown(originEvent, nowMs);
  // 공연 안내 버튼이 모바일/태블릿 이상 두 자리에 마운트돼서 여기서 한 번만 구독.
  const scheduleStatus = useScheduleStatus();

  // 모바일은 카드 1개만 보여줄 수 있어서, 내한을 항상 우선 노출하고 내한이
  // 종료된 뒤에만 원정을 기본으로 보여줍니다. 태블릿 이상은 둘 다 노출합니다.
  const isVisitAvailable = !visit.isDone;
  const mobileEvent = isVisitAvailable ? visitEvent : originEvent;
  const mobile = isVisitAvailable ? visit : origin;

  // 첫 카운트다운 계산 전에는 어느 공연을 보여줄지(종료 여부)가 아직 틀린
  // 상태라, 그대로 보여주면 NEXT VISIT가 떴다가 곧바로 NEXT STAGE로 바뀐다.
  // 자리는 그대로 차지한 채(invisible) 계산이 끝난 뒤에 보여준다.
  const isCountdownReady = nowMs !== null;

  // 모바일은 카드가 1개뿐이라 독립적으로 접고 펼 수 있습니다(기본은 접힘).
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // 태블릿 이상은 내한/원정 카드가 동시에 보이는데, 이 중 하나는 항상
  // 펼쳐져 있어야 해서 "몇 번째가 열려 있는지"만 값으로 갖습니다(null 없음).
  // 처음 펼쳐지는 쪽은 남은 시간이 더 짧은(더 임박한) 이벤트(위
  // getInitialTabletOpenAccent 참고). 이미 열려 있는 쪽을 다시 클릭하면
  // 같은 값으로 다시 set되어 사실상 no-op이 되고, 닫혀 있던 쪽을 클릭하면
  // 그쪽으로 전환됩니다. isDone이어도(날짜가 지나도) NextEventCard가 내용을
  // 계속 렌더링하므로, 열려 있던 쪽이 종료돼도 펼침 콘텐츠가 사라지지
  // 않습니다 — 다른 쪽으로 강제 전환할 필요 없이 tabletOpenAccent를 그대로
  // 씁니다.
  const [tabletOpenAccent, setTabletOpenAccent] = useState<Event["accent"]>(
    visitEvent.accent,
  );
  // 마운트 이후(클라이언트 전용)에만 실제 시각 기준으로 보정 — 위 hydration
  // mismatch 설명 참고. Date.now()는 렌더 중에 읽으면(즉 여기서 값을 그대로
  // derive하면) 그 값 자체가 서버/클라이언트 사이에 달라질 수 있어서
  // set-state-in-effect 규칙이 권장하는 "렌더 중 계산"으로는 애초에 풀 수
  // 없는 경우입니다 — 마운트 후 클라이언트에서만 한 번 보정하는 게 의도된
  // 동작입니다.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Date.now() 기반이라 렌더 중 계산이 불가능(위 주석 참고)
    setTabletOpenAccent(getInitialTabletOpenAccent());
  }, []);

  // NextEventCard가 memo로 감싸여 있어서, onToggle을 인라인 화살표 함수로
  // 내려주면 매 렌더마다 참조가 바뀌어 memo가 무력화됩니다 — useCallback으로
  // 참조를 고정.
  const toggleMobile = useCallback(() => setIsMobileOpen((open) => !open), []);
  const openVisit = useCallback(
    () => setTabletOpenAccent(visitEvent.accent),
    [],
  );
  const openOrigin = useCallback(
    () => setTabletOpenAccent(originEvent.accent),
    [],
  );

  return (
    <>
      <Header />
      {/* PC 메인의 언어 고르기는 푸터에 있다. 화면이 낮으면(xlow) 푸터가 통째로 숨으니 그때만
      로고(Header)와 같은 높이의 오른쪽 위에 띄운다. 모바일은 상단 바(MobileHeader)에 있다. */}
      <LangSwitcher
        className={cn(
          "hidden",
          // 배경 그림 위라 어두운 반투명 면을 깔아 글자가 묻히지 않게
          "rounded-control border border-white/15 bg-black/45 backdrop-blur-sm",
          "tablet:xlow:absolute tablet:xlow:top-8 tablet:xlow:right-10 tablet:xlow:z-20 tablet:xlow:block",
        )}
      />

      <main data-role="hero" className="flex flex-1 flex-col">
        {/* 모바일(640px): 세로 레이아웃 */}
        <div className={cn("relative flex flex-1 flex-col", "tablet:hidden")}>
          {/* 높이 880px 기준 - 이상 absolute, 이하 flex */}
          <div
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-3 px-4",
              "short:static short:flex-1 short:justify-end short:pb-1",
            )}
          >
            <div className="flex w-full flex-col gap-2">
              {navLinks.map((link) => (
                <MainNavLink key={link.href} {...link} />
              ))}
            </div>
            <PracticeShortcuts
              songs={practiceSongs}
              layout="chips"
              className="w-full"
            />
          </div>

          <div className="mt-auto flex flex-col gap-1.5 px-4 pt-2.5 pb-1">
            <div className={cn(!isCountdownReady && "invisible")}>
              <NextEventCard
                event={mobileEvent}
                remaining={mobile.remaining}
                isEventDay={mobile.isEventDay}
                daysUntilEvent={mobile.daysUntilEvent}
                isDone={mobile.isDone}
                activePerformance={mobile.activePerformance}
                isOpen={isMobileOpen}
                onToggle={toggleMobile}
              />
            </div>
            <ConcertQuickPanel status={scheduleStatus} />
          </div>
        </div>
        {/* MOBILE END */}

        <section
          id="main-left"
          data-role="visit-info"
          // 화면 정가운데(top-1/2)에 고정하면 높이가 낮을 때 위쪽이 Header와
          // 겹친다. 위아래를 Header 높이만큼 똑같이 비운 영역에 가둬서, 여유가
          // 있으면 예전처럼 화면 가운데에 오고 모자라면 Header 바로 아래에서
          // 시작해 아래로만 넘치게 한다(my-auto는 넘칠 때 0이 된다).
          // 낮은 화면(880px 이하)은 가운데 정렬할 여유가 없어서 Header 바로
          // 아래에 붙이고, 아래는 푸터 자리만 비운다. 700px 이하는 푸터를
          // 숨기므로(Footer) 화면 가장자리 여백만 둔다. 이 열은 공연 안내 패널이
          // 오른쪽으로 열려서 스크롤 박스로 만들 수 없다 — 대신 700px 이하에서
          // 로고·포스터·카운트다운을 줄여 넘치지 않게 한다.
          className={cn(
            "fixed top-44 bottom-44 left-10 hidden flex-col",
            // pc는 로고가 더 커서(w-80, 낮은 화면은 w-72) 그만큼 아래에서 시작한다.
            "tablet:flex pc:top-56 pc:short:top-52",
            "short:bottom-20 xlow:bottom-10",
            "tablet:xlow:top-40 pc:xlow:top-44",
          )}
        >
          <div className="short:mt-0 xlow:gap-2 my-auto flex flex-col gap-3">
            <div
              className={cn(
                "xlow:gap-2 flex flex-col gap-3",
                !isCountdownReady && "invisible",
              )}
            >
              <NextEventCard
                event={visitEvent}
                remaining={visit.remaining}
                isEventDay={visit.isEventDay}
                daysUntilEvent={visit.daysUntilEvent}
                isDone={visit.isDone}
                activePerformance={visit.activePerformance}
                isOpen={tabletOpenAccent === visitEvent.accent}
                onToggle={openVisit}
              />

              {/* 태블릿 이상에서는 내한/원정 둘 다 각자의 타이머와 함께 노출. */}
              <NextEventCard
                event={originEvent}
                remaining={origin.remaining}
                isEventDay={origin.isEventDay}
                daysUntilEvent={origin.daysUntilEvent}
                isDone={origin.isDone}
                activePerformance={origin.activePerformance}
                isOpen={tabletOpenAccent === originEvent.accent}
                onToggle={openOrigin}
              />
            </div>

            {/* 공연 안내는 원정 공연(투어) 일정이라 원정 카드 아래에 붙인다. 내한
            카드를 펼쳐도 숨기지 않는다 — 티켓 마감 같은 시한 정보가 같이 사라진다. */}
            <ConcertQuickPanel
              status={scheduleStatus}
              className={cn("tablet:max-w-80", "pc:max-w-96 wide:max-w-104")}
            />
          </div>
        </section>

        <div
          id="main-right"
          className={cn(
            // 메뉴 버튼이 안쪽 여백(px-4)을 갖고 있어서, 글자 끝이 다른 요소들과
            // 같은 화면 가장자리 40px에 오도록 right-6 + 카드 mr-4로 맞춘다.
            // 위는 공식 링크, 아래는 푸터를 피한 영역에 가둔다 — 여유가 있으면
            // 화면 가운데, 모자라면 곡 카드가 줄어들며 카드 안이 스크롤된다.
            // 높이가 낮아도 메뉴와 곡 카드는 항상 세로 1열을 유지한다.
            // 700px 이하는 푸터를 숨기므로(Footer) 아래는 가장자리 여백만 둔다.
            "fixed top-24 right-6 bottom-24 hidden flex-col",
            "tablet:flex xlow:bottom-10",
          )}
        >
          <div className="short:gap-4 my-auto flex min-h-0 flex-col items-end gap-6">
            <nav
              data-role="site-nav"
              className="short:gap-1 flex shrink-0 flex-col items-end gap-3"
            >
              {navLinks.map((link) => (
                <MainNavLink key={link.href} {...link} />
              ))}
            </nav>
            <PracticeShortcuts
              songs={practiceSongs}
              layout="list"
              className="mr-4 min-h-0"
            />
          </div>
        </div>
      </main>
    </>
  );
}
