import { useEffect, useRef, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { useScrollEdges } from "@/lib/use-scroll-edges";
import { FOCUS_RING } from "@/components/button-styles";
import { groupTourDates } from "@/features/zutopia/lives/date-groups";
import { stripLabels } from "@/features/zutopia/lives/tour-nav";
import { setlistSongCount } from "@/features/zutopia/lives/medley";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { ListIcon } from "@/components/icons/ListIcon";
import { PlaneIcon } from "@/components/icons/PlaneIcon";
import { formatMonthDay, formatWeekdayShort } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import { livesDict } from "@/i18n/dictionaries/lives";
import { isKorea } from "@/features/zutopia/place-names";
import { displayCity } from "@/features/zutopia/lives/region";
import { localizeShowLabel } from "@/features/zutopia/lives/shows";
import {
  CANCELED_TEXT_CLASS,
  LIVE_SURFACE_CLASS,
  LIVE_TAG_CLASS,
  LIVE_TAG_TONE,
} from "@/features/zutopia/lives/surface";
import type { TourDateEntry } from "@/features/zutopia/lives/types";

/**
 * 투어 상세 왼쪽 "공연 일정" — 고르는 목록. 맨 위 "공통 셋리"(공통 세트리스트가 있을 때) +
 * "공연별" 공연일. 고른 것 하나만 오른쪽(TourOverview)에 보여서, 목록엔 도시·날짜·곡 수만
 * 둔다(선택곡 미리보기·그림 없음).
 * - PC(`pc:`): 세로 목록 — "공통 셋리"는 날짜 줄과 같은 고르는 줄(목록 아이콘 + "모든 공연
 *   공통")로 선택지임을 드러내고, 아래 "공연별" 제목 + 도시 머리(같은 도시·공연장 연달은 공연일
 *   묶음, date-groups.ts) 아래 날짜 줄(날짜·요일·DAY 색 태그(세트리스트와 같은 색)·회차 ·
 *   오른쪽 정렬 곡 수 열 + 꺾쇠 ›, 취소는
 *   회색·취소선·누를 수 없음). 고른 줄은 분홍 바탕 + 분홍 날짜·꺾쇠.
 * - 그 미만: 가로로 넘기는 밑줄 탭 한 줄(tour-nav.ts stripLabels — 도시가 바뀔 때만 도시 이름,
 *   취소일 없음). 고른 탭이 보이게 가로로 맞춘다. 가려진 쪽 끝엔 배경색 그라데이션 + 꺾쇠
 *   버튼(StripEdge — 누르면 그쪽으로 넘김).
 * selectedId = null이면 투어 세트리스트.
 */
export function TourDateNav({
  dates,
  hasCommon,
  selectedId,
  onSelect,
}: {
  dates: TourDateEntry[];
  hasCommon: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { lang, t } = useI18n({ lives: livesDict });
  const text = t.lives;
  const labels = stripLabels(dates, lang);
  const stripRef = useRef<HTMLDivElement>(null);
  // 탭 줄은 스크롤바를 숨겨서, 가려진 쪽 끝에 그라데이션 + 꺾쇠 버튼을 얹어 옆에
  // 더 있음을 알린다. 고른 날짜로 스스로 넘어가 중간에서 열리기도 해서 양쪽을 다 본다.
  const stripEdges = useScrollEdges(stripRef);
  useEffect(() => {
    const active = stripRef.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    active?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedId]);

  // 고르는 줄 — 고른 줄은 분홍 바탕, 오른쪽 꺾쇠(›)는 "누르면 옆에 세트리스트가 열린다"는
  // 표시(마우스를 올리면 살짝 오른쪽으로).
  const rowClass = (active: boolean) =>
    cn(
      "group flex w-full items-center gap-2 rounded-control px-3 py-1.5 text-left text-sm transition-colors",
      FOCUS_RING,
      active ? "bg-ztmy-magenta/20" : "hover:bg-white/[0.06]",
    );
  const chevron = (active: boolean) => (
    <ChevronLeftIcon
      className={cn(
        "size-3.5 shrink-0 rotate-180 transition-[translate,color]",
        active
          ? "text-ztmy-pink"
          : "text-white/30 group-hover:translate-x-0.5 group-hover:text-white/70",
      )}
    />
  );

  return (
    <>
      {/* PC — 세로 목록 */}
      <nav
        aria-label={text.tour.schedule}
        className={cn(
          LIVE_SURFACE_CLASS,
          // overflow-x-hidden: 긴 회차 표기가 와도 가로 스크롤 대신 회차만 말줄임.
          "pc:flex rounded-card hidden flex-col gap-0.5 overflow-x-hidden overflow-y-auto p-1.5",
          "max-h-[calc(100dvh-12rem)]",
        )}
      >
        {hasCommon && (
          // 날짜 줄과 같은 고르는 줄 모양 — 아이콘·두 줄 글자로 "전체 공통" 선택지임을 드러낸다.
          <button
            type="button"
            aria-pressed={selectedId === null}
            onClick={() => onSelect(null)}
            className={cn(rowClass(selectedId === null), "py-2")}
          >
            <ListIcon
              className={cn(
                "size-4 shrink-0",
                selectedId === null ? "text-ztmy-pink" : "text-white/60",
              )}
            />
            <span className="flex min-w-0 flex-1">
              <span
                className={cn(
                  "font-semibold",
                  selectedId === null ? "text-ztmy-pink" : "text-white",
                )}
              >
                {text.tour.commonShort}
              </span>
            </span>
            {chevron(selectedId === null)}
          </button>
        )}
        {hasCommon && (
          <p className="mt-1 border-t border-white/10 px-3 pt-2.5 text-sm text-white/45">
            {text.tour.perShow}
          </p>
        )}
        {groupTourDates(dates).map((group, index) => (
          <div
            key={group[0].id}
            className={cn(
              "flex flex-col gap-0.5",
              hasCommon ? "pt-0.5" : "pt-1.5",
              index > 0 && "mt-1 border-t border-white/10 pt-1.5",
            )}
          >
            <p className="flex flex-wrap items-center gap-x-1.5 px-3 py-1">
              <span
                className={cn(
                  "text-base font-bold",
                  group.every((date) => date.canceled)
                    ? CANCELED_TEXT_CLASS
                    : "text-white",
                )}
              >
                {displayCity(group[0].city, group[0].cityOriginal, lang)}
              </span>
              {/* 내한 — 머리의 "첫 번째 내한"과 같은 분홍 굵은 글자 + 비행기 아이콘(뱃지 없이) */}
              {isKorea(group[0].country) && (
                <span className="text-ztmy-pink inline-flex items-center gap-1 text-sm font-semibold">
                  <PlaneIcon className="size-3.5 shrink-0" />
                  {text.koreaTag}
                </span>
              )}
            </p>
            {group.map((date) => {
              const md = formatMonthDay(date.startDate, lang);
              const weekday = `(${formatWeekdayShort(date.startDate, lang)})`;
              const showLabel = localizeShowLabel(date.showLabel, lang);
              const active = date.id === selectedId;
              const muted = date.canceled
                ? CANCELED_TEXT_CLASS
                : "text-white/45";
              const content = (
                <>
                  {/* 날짜·요일·DAY 태그·곡 수는 줄바꿈하지 않는다("4월 / 21일"로
                  쪼개지지 않게) — 폭이 모자라면 회차(showLabel)만 말줄임으로 줄어든다. */}
                  <span
                    className={cn(
                      "shrink-0 font-medium whitespace-nowrap tabular-nums",
                      date.canceled
                        ? CANCELED_TEXT_CLASS
                        : active
                          ? "text-ztmy-pink"
                          : "text-white/85",
                    )}
                  >
                    {md}
                  </span>
                  <span className={cn("shrink-0 whitespace-nowrap", muted)}>
                    {weekday}
                  </span>
                  {/* DAY는 오른쪽 세트리스트의 DAY 태그(SongLink)와 같은 색 태그 — 흐린
                  글자인 곡 수와 모양부터 달라 헷갈리지 않고, 세트리스트의 DAY와 바로
                  이어진다. 취소된 날은 색을 빼 회색으로. */}
                  {date.dayNumber ? (
                    <span
                      className={cn(
                        LIVE_TAG_CLASS,
                        date.canceled
                          ? "bg-white/10 text-white/40"
                          : LIVE_TAG_TONE.day[
                              (date.dayNumber - 1) % LIVE_TAG_TONE.day.length
                            ],
                      )}
                    >
                      DAY {date.dayNumber}
                    </span>
                  ) : null}
                  {showLabel && (
                    <span className={cn("min-w-0 truncate", muted)}>
                      {showLabel}
                    </span>
                  )}
                  {/* 오른쪽 열 — 곡 수(또는 취소 태그)를 고정폭 오른쪽 정렬로 두어 줄마다
                  세로로 맞는 표의 한 열처럼 보이게 한다. 취소 줄은 꺾쇠 자리를,
                  세트리스트 없는 날은 곡 수 칸을 비워 두어 오른쪽 끝이 다른 줄과 맞는다. */}
                  <span className="ml-auto flex shrink-0 items-center gap-1">
                    {date.canceled ? (
                      <span
                        className={cn(LIVE_TAG_CLASS, LIVE_TAG_TONE.canceled)}
                      >
                        {text.canceledShort}
                      </span>
                    ) : (
                      // 세트리스트가 없는 날도 칸은 남겨(빈 칸) 오른쪽 끝이 다른 줄과 맞는다.
                      <span
                        className={cn(
                          "min-w-10 text-right whitespace-nowrap tabular-nums",
                          active ? "text-white/80" : "text-white/40",
                        )}
                      >
                        {date.setlist.length > 0 &&
                          text.setlist.songCount(
                            setlistSongCount(date.setlist),
                          )}
                      </span>
                    )}
                    {date.canceled ? (
                      <span aria-hidden className="size-3.5 shrink-0" />
                    ) : (
                      chevron(active)
                    )}
                  </span>
                </>
              );
              return date.canceled ? (
                <div key={date.id} className={rowClass(false)}>
                  {content}
                </div>
              ) : (
                <button
                  key={date.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(date.id)}
                  className={rowClass(active)}
                >
                  {content}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* 모바일·태블릿 — 가로로 넘기는 밑줄 탭 */}
      <div className="pc:hidden relative">
        <div
          ref={stripRef}
          role="group"
          aria-label={text.tour.schedule}
          className="flex scrollbar-none gap-5 overflow-x-auto border-b border-white/10"
        >
          {[
            ...(hasCommon ? [{ id: null, label: text.tour.commonShort }] : []),
            ...[...labels].map(([id, label]) => ({ id, label })),
          ].map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id ?? "common"}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(item.id)}
                className={cn(
                  "-mb-px shrink-0 border-b-2 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                  FOCUS_RING,
                  active
                    ? "border-ztmy-pink text-white"
                    : "border-transparent text-white/55 hover:text-white",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {stripEdges.left && <StripEdge side="left" stripRef={stripRef} />}
        {stripEdges.right && <StripEdge side="right" stripRef={stripRef} />}
      </div>
    </>
  );
}

/**
 * 탭 줄의 가려진 쪽 끝 — 페이지 배경색으로 덮어 가는 그라데이션 위에 꺾쇠 버튼.
 * 배경이 사진이라 내용을 투명하게 지우는(mask) 것만으로는 화면 끝이 원래 흐린
 * 것처럼 보여서, 색으로 덮고 꺾쇠로 "옆에 더 있고 넘길 수 있다"를 알린다.
 * 그라데이션은 누름을 통과시키고(pointer-events-none) 꺾쇠만 누를 수 있다. 꺾쇠는
 * 손가락용 지름길이라 키보드·화면 읽기에선 뺀다(탭 자체를 Tab으로 돌면 고른 탭이
 * 보이게 넘어간다).
 */
function StripEdge({
  side,
  stripRef,
}: {
  side: "left" | "right";
  stripRef: RefObject<HTMLDivElement | null>;
}) {
  const scroll = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    strip.scrollBy({
      left: (side === "left" ? -1 : 1) * strip.clientWidth * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div
      className={cn(
        // 아래 1px은 탭 줄 구분선 자리라 덮지 않는다.
        "pointer-events-none absolute top-0 bottom-px flex w-14 items-center",
        "from-background via-background/80 to-transparent",
        side === "left"
          ? "left-0 justify-start bg-linear-to-r"
          : "right-0 justify-end bg-linear-to-l",
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={scroll}
        className="rounded-control pointer-events-auto flex size-8 items-center justify-center text-white/80 transition-colors hover:text-white"
      >
        <ChevronLeftIcon
          className={cn("size-4", side === "right" && "rotate-180")}
        />
      </button>
    </div>
  );
}
