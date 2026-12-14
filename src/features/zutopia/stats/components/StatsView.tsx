"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ThumbImage } from "@/components/ThumbImage";
import { SidePanel } from "@/components/SidePanel";
import { MyStats } from "./MyStats";
import { ShareButton } from "@/components/ShareButton";
import { cn } from "@/lib/utils";
import {
  ACTIVE_FILTER_CHIP_CLASS,
  FILTER_CHIP_CLASS,
  FOCUS_RING,
  LINK_BUTTON_CLASS,
} from "@/components/button-styles";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { getFeedbackUrl } from "@/lib/feedback";
import { type SortFilterOption } from "@/features/zutopia/components/SortFilterBar";
import { SectionHeader } from "@/components/SectionHeader";
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import { useI18n } from "@/i18n/I18nProvider";
import { statsDict } from "@/i18n/dictionaries/stats";
import type { Lang } from "@/i18n/locales";
import {
  cellSortKey,
  DEFAULT_SORT,
  filterRows,
  nextSort,
  sortRows,
  type SortColumn,
  type SortState,
} from "../table-sort";
import {
  MISSING_SELECTED_RECORD_ID,
  MISSING_SETLIST_RECORD_ID,
  statsJsonPath,
  type StatCell,
  type StatRecord,
  type StatRow,
  type StatSection,
  type StatSummary,
  type StatTrend,
} from "../types";

type SectionFilter = "all" | StatSection["id"];

/** 카드에 1위 아래로 보여 줄 줄 수(2~5위). 나머지는 "전체 순위 보기" 표에서. */
const RUNNER_UP_COUNT = 4;

// 전체 순위표 — 빌드 때 만든 /zutopia/stats.json을 처음 열 때 한 번 받는다
// (페이지엔 기록마다 앞 5줄만 실려 있다). 실패하면 다음에 다시 받는다.
// 언어마다 따로(/ja/zutopia/stats.json 등) — 언어를 바꿔 다른 페이지로 가도 섞이지 않게.
const tablesPromises = new Map<Lang, Promise<Record<string, StatRow[]>>>();
function loadTables(lang: Lang) {
  const cached = tablesPromises.get(lang);
  if (cached) return cached;
  const promise = fetch(statsJsonPath(lang))
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<Record<string, StatRow[]>>;
    })
    .catch((error: unknown) => {
      tablesPromises.delete(lang);
      throw error;
    });
  tablesPromises.set(lang, promise);
  return promise;
}

/**
 * 통계 페이지 — 카드 최소화: 맨 위 요약은 카드 한 장에 칸(지표 띠), 구역 고르기는 밑줄 탭,
 * 곡·앨범·공연·장소 구역마다 카드 밖 제목 줄(SectionHeader) + 기록마다 카드(각자 독립된 기록이라
 * 카드로 둔다). 카드는 1위를 크게
 * (그림·이름·대표 값·설명), 그 아래 2~5위를 한 줄씩, 맨 아래 "전체 순위 보기"를
 * 누르면 옆 창(SidePanel)에 전체 순위표가 열린다(stats.json에서 받음). 값은 빌드 때 다
 * 계산돼 내려온다(compute.ts). 창이 닫히며 미끄러지는 동안에도 마지막 기록을
 * 그대로 보여 주려고 연 기록(shown)과 열림 여부(open)를 따로 둔다.
 */
export function StatsView({
  sections,
  summary,
}: {
  sections: StatSection[];
  summary: StatSummary;
}) {
  const { t } = useI18n({ stats: statsDict });
  const text = t.stats.view;
  const [filter, setFilter] = useState<SectionFilter>("all");
  const [shown, setShown] = useState<StatRecord | null>(null);
  const [open, setOpen] = useState(false);
  const recordCount = sections.reduce(
    (sum, section) => sum + section.records.length,
    0,
  );
  const options: SortFilterOption<SectionFilter>[] = [
    { value: "all", label: text.all, count: recordCount },
    ...sections.map((section) => ({
      value: section.id,
      label: section.title,
      count: section.records.length,
    })),
  ];
  const visible = sections.filter(
    (section) => filter === "all" || section.id === filter,
  );
  // 기록마다 공유 주소(/zutopia/stats#기록id) — 열면 주소에 붙이고 닫으면 뗀다.
  // replaceState라 뒤로 가기 기록은 쌓이지 않는다.
  // 공유 주소(#)로 연 창인지 — 카드 버튼으로 연 창은 닫으면 그 버튼으로 포커스가
  // 돌아가지만(use-dialog-focus), 주소로 연 창은 돌아갈 곳이 없다.
  const openedFromHash = useRef(false);
  const openRecord = (record: StatRecord) => {
    openedFromHash.current = false;
    setShown(record);
    setOpen(true);
    window.history.replaceState(null, "", `#${record.id}`);
  };
  const closeRecord = () => {
    setOpen(false);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    if (!openedFromHash.current || !shown) return;
    openedFromHash.current = false;
    // 주소로 연 창을 닫으면 그 카드의 "전체 순위 보기"로 포커스를 두고 보이게 한다 —
    // 그 사이 위 내용(내 기록)이 늘어 카드가 밀렸을 수 있다.
    const button = document
      .getElementById(shown.id)
      ?.querySelector<HTMLElement>('button[aria-haspopup="dialog"]');
    if (!button) return;
    button.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    button.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  // 주소에 #기록id가 있으면(공유 링크로 들어왔거나 주소를 고쳤을 때) 그 기록을 연다.
  useEffect(() => {
    const records = [
      ...sections.flatMap((section) => section.records),
      summary.missing,
      summary.selectedMissing,
    ];
    // 기록 id는 ASCII라 디코딩하지 않는다(잘못된 %인코딩 주소에서 오류가 나지 않게).
    const recordFromHash = () =>
      records.find((item) => item.id === window.location.hash.slice(1));
    const record = recordFromHash();
    if (record) {
      openedFromHash.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 주소(#)는 브라우저에서만 읽을 수 있어 첫 상태를 여기서 맞춘다
      setShown(record);
      setOpen(true);
    }
    // 열린 채 주소의 #을 지우거나 없는 기록으로 바꾸면 창을 닫는다.
    const onHashChange = () => {
      const next = recordFromHash();
      if (next) {
        openedFromHash.current = true;
        setShown(next);
      }
      setOpen(!!next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [sections, summary.missing, summary.selectedMissing]);

  return (
    <div className="flex flex-col gap-8">
      <MyStats />

      <SummaryRow summary={summary} onOpenRecord={openRecord} />

      {/* 구역 고르기 — 카드 대신 밑줄 탭(투어 상세 판 탭과 같은 모양), 탭 옆 기록 수 */}
      <div
        role="group"
        aria-label={text.sectionGroup}
        className="drop-shadow-legible-sm flex scrollbar-none gap-x-5 overflow-x-auto border-b border-white/15"
      >
        {options.map((option) => {
          const active = option.value === filter;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option.value)}
              className={cn(
                "-mb-px flex shrink-0 items-baseline gap-1.5 border-b-2 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                "tablet:text-base",
                FOCUS_RING,
                active
                  ? "border-ztmy-pink text-white"
                  : "border-transparent text-white/55 hover:text-white",
              )}
            >
              {option.label}
              <span className="font-mono text-xs font-normal text-white/45 tabular-nums">
                {option.count}
              </span>
            </button>
          );
        })}
      </div>

      <div key={filter} className="animate-content-in flex flex-col gap-10">
        {visible.map((section) => (
          <section key={section.id} className="flex flex-col gap-3">
            <SectionHeader
              title={<h2>{section.title}</h2>}
              meta={text.count(section.records.length)}
            />
            {/* 기록마다 카드 — 같은 줄의 카드는 높이가 같고(격자 기본), 줄마다 높이를 억지로
                맞추지 않는다(카드 안 빈 자리 없음). */}
            <ul className="tablet:grid-cols-2 pc:grid-cols-3 grid grid-cols-1 gap-4">
              {section.records.map((record) => (
                // id — 공유 주소(#기록id)로 들어오면 그 카드로 스크롤된다(헤더에 가리지 않게 여백).
                <li
                  key={record.id}
                  id={record.id}
                  className="min-w-0 scroll-mt-24"
                >
                  <RecordCard
                    record={record}
                    onOpen={() => openRecord(record)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <SidePanel
        open={open}
        title={shown?.title ?? ""}
        subtitle={shown?.detail ?? shown?.description}
        onClose={closeRecord}
        size="wide"
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {shown?.id === MISSING_SETLIST_RECORD_ID && (
            <a
              href={getFeedbackUrl({ title: text.feedbackSetlist })}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_BUTTON_CLASS}
            >
              {text.reportSetlist}
            </a>
          )}
          {shown?.id === MISSING_SELECTED_RECORD_ID && (
            <a
              href={getFeedbackUrl({ title: text.feedbackSelected })}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_BUTTON_CLASS}
            >
              {text.reportSelected}
            </a>
          )}
          {/* 이 기록 주소(#기록id) 공유 — 복사 안내는 버튼 아래로(창 위쪽에서 잘리지 않게) */}
          <ShareButton tooltipClassName="top-full bottom-auto left-0 right-auto mt-2 mb-0" />
        </div>
        {/* 1위의 연도별 흐름 — 카드 높이를 흔들지 않게 카드 대신 여기에 */}
        {shown?.trend && shown.rows[0] && (
          <div className="mb-4 border-b border-white/10 pb-4">
            <TrendBars trend={shown.trend} subject={shown.rows[0].name} />
          </div>
        )}
        {shown && <FullTable key={shown.id} record={shown} />}
      </SidePanel>
    </div>
  );
}

/**
 * 맨 위 요약 — 공연일 수·세트리스트 확보율·라이브로 부른 곡·해외 공연을 카드 한 장의 칸으로.
 * 확보율 타일엔 얇은 막대(같은 색 계열의 옅은 바탕 위 채움)와, 세트리스트가 없는
 * 공연·선택곡을 모르는 공연 목록을 옆 창으로 여는 버튼(있는 것만)을 둔다 — 곡 기록을
 * 얼마나 믿을 수 있는지 보이게.
 */
function SummaryRow({
  summary,
  onOpenRecord,
}: {
  summary: StatSummary;
  onOpenRecord: (record: StatRecord) => void;
}) {
  const text = useI18n({ stats: statsDict }).t.stats.view;
  const gaps = [
    { record: summary.missing, label: text.gapSetlist },
    { record: summary.selectedMissing, label: text.gapSelected },
  ].filter((gap) => gap.record.total > 0);
  return (
    // 숫자마다 카드 대신 카드 한 장에 칸 — 칸 사이 가는 선(기록 격자와 같은 방법).
    <div className="surface overflow-hidden">
      {/* 칸이 홀수면 모바일(2칸)에서 첫 칸(현장 공연일)이 한 줄을 다 쓴다 — 빈 칸이 남지 않게. */}
      <ul
        className={cn(
          "-mr-px -mb-px grid grid-cols-2",
          summary.items.length === 5
            ? "tablet:grid-cols-5"
            : "tablet:grid-cols-4",
        )}
      >
        {summary.items.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              "flex flex-col gap-1 border-r border-b border-white/10 p-4",
              "tablet:p-5",
              index === 0 &&
                summary.items.length % 2 === 1 &&
                "tablet:col-span-1 col-span-2",
            )}
          >
            <p className="text-sm text-white/60">{item.label}</p>
            <p className="tablet:text-3xl text-2xl font-semibold text-white tabular-nums">
              {item.value}
            </p>
            {item.ratio != null && (
              <span
                role="presentation"
                className="bg-ztmy-pink/20 rounded-tag mt-1 h-2 overflow-hidden"
              >
                <span
                  className="bg-ztmy-pink rounded-tag block h-full"
                  style={{ width: `${Math.round(item.ratio * 100)}%` }}
                />
              </span>
            )}
            {item.note && (
              <p className="text-sm text-white/50 tabular-nums">{item.note}</p>
            )}
            {item.list && (
              // 아직 미방문 도도부현 — 지명마다 각진 꼬리표로 따로 세워 한눈에 보이게.
              <div className="mt-1 flex flex-col gap-1.5">
                <p className="text-sm text-white/60">{item.list.label}:</p>
                <ul className="flex flex-wrap gap-1">
                  {item.list.items.map((name) => (
                    <li
                      key={name}
                      className="rounded-tag border-ztmy-pink/50 bg-ztmy-pink/10 border px-1.5 py-0.5 text-sm leading-none font-semibold whitespace-nowrap text-white"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {item.gapLinks && gaps.length > 0 && (
              <div className="mt-auto flex flex-col items-start gap-0.5 pt-1">
                {gaps.map(({ record, label }) => (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className={cn(
                      "rounded-control text-left text-sm text-white/75 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white",
                      FOCUS_RING,
                    )}
                  >
                    {text.gapCount(label, record.total)}
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 기록 카드 — 위계: 대표 값(가장 크게, 마젠타) > 1위 이름(굵은 흰 글자) > 기록 제목(작은 흐린
 * 라벨) > 2~5위(작게) > 덧붙임(흐리게). 기록 설명은 카드에 두지 않는다(옆 창 부제에).
 * 빈 자리를 미리 잡아 두지 않는다 — 그림·아랫줄·덧붙임·2~5위·막대는 있을 때만. 같은 줄의
 * 카드는 격자가 높이를 맞추고 "전체 순위 보기"는 맨 아래(mt-auto). 연도별 흐름 그래프는 옆 창.
 */
function RecordCard({
  record,
  onOpen,
}: {
  record: StatRecord;
  onOpen: () => void;
}) {
  const { lang, t } = useI18n({ stats: statsDict });
  const text = t.stats.view;
  const [leader, ...rest] = record.rows;
  const coLeaders = record.leaderCount;
  const runnersUp = rest.slice(0, RUNNER_UP_COUNT);
  const scale =
    record.bars === false ? null : runnerUpScale(leader, runnersUp, lang);

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden",
        ZUTOPIA_SURFACE_CLASS,
      )}
    >
      <div className={cn("flex flex-col gap-3 p-4", "tablet:p-5")}>
        <h3 className="text-sm leading-snug font-semibold text-white/60">
          {record.title}
        </h3>

        {leader ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {leader.image && (
                <ThumbImage
                  src={leader.image}
                  displayWidth={64}
                  className="rounded-card size-12 shrink-0 bg-black/40 object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <RowName
                  row={leader}
                  className={cn(
                    "line-clamp-2 text-lg leading-snug font-bold break-keep whitespace-normal text-white",
                    "tablet:text-xl",
                  )}
                />
                {(coLeaders > 1 || leader.sub) && (
                  <p className="truncate text-sm text-white/55">
                    {coLeaders > 1 && (
                      <span className="text-ztmy-pink">
                        {text.coLeaders(coLeaders)}
                        {leader.sub && " "}
                      </span>
                    )}
                    {leader.sub}
                  </p>
                )}
              </div>
            </div>
            <Figure cell={leader.cells[0]} />
            {leader.note && (
              <p className="truncate text-sm text-white/50" title={leader.note}>
                {leader.note}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-white/55">{text.empty}</p>
        )}

        {runnersUp.length > 0 && (
          <ol className="flex flex-col gap-2 border-t border-white/10 pt-3">
            {runnersUp.map((row, index) => (
              <li key={row.key} className="flex flex-col gap-1 text-sm">
                <span className="flex items-baseline gap-3">
                  <span className="w-5 shrink-0 text-right text-white/45 tabular-nums">
                    {row.rank}
                  </span>
                  <RowName row={row} className="flex-1 text-white/80" />
                  <span className="max-w-[45%] shrink-0 truncate font-medium text-white/90 tabular-nums">
                    <CellText cell={row.cells[0]} />
                  </span>
                </span>
                {/* 1위 대비 비율 — 값이 큰 순서인 기록만(없으면 줄도 없음). */}
                {scale && (
                  <span
                    aria-hidden
                    className="rounded-tag ml-8 h-1 overflow-hidden bg-white/[0.06]"
                  >
                    <span
                      className="bg-ztmy-pink/70 rounded-tag block h-full"
                      style={{ width: `${scale[index] * 100}%` }}
                    />
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      {record.total > 0 ? (
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-label={text.openFullLabel(record.title, record.total)}
          className={cn(
            "mt-auto flex w-full items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white",
            "tablet:px-5",
            FOCUS_RING,
            "focus-visible:ring-inset",
          )}
        >
          {text.openFull}
          <span className="flex items-center gap-1.5 text-white/50 tabular-nums">
            {text.count(record.total)}
            <ChevronLeftIcon className="size-3.5 rotate-180" />
          </span>
        </button>
      ) : (
        // 기록이 없어도 같은 높이의 맨 아래 줄
        <p
          className={cn(
            "mt-auto border-t border-white/10 px-4 py-3 text-sm text-white/40",
            "tablet:px-5",
          )}
        >
          {text.noRanking}
        </p>
      )}
    </article>
  );
}

/**
 * 2~5위 막대의 길이(1위 대비 0~1) — 대표 값이 모두 숫자이고 1위가 가장 큰 기록
 * (많은 순)일 때만. 적은 순 기록(가장 적게 불린 곡 등)이나 글자 값이면 null.
 */
function runnerUpScale(
  leader: StatRow | undefined,
  rows: StatRow[],
  lang: Lang,
): number[] | null {
  if (!leader || rows.length === 0) return null;
  const top = cellSortKey(leader.cells[0], lang);
  if (typeof top !== "number" || top <= 0) return null;
  const values = rows.map((row) => cellSortKey(row.cells[0], lang));
  if (
    !values.every(
      (value): value is number =>
        typeof value === "number" && value >= 0 && value <= top,
    )
  )
    return null;
  return values.map((value) => value / top);
}

/**
 * 1위 대표 값 — 숫자만 크고 굵게, 앞뒤 글자("회", "%p", "지점")는 작게. 숫자가
 * 없으면 글자 그대로. 본문 서체를 쓴다(로고 서체는 일본어 조각 @font-face가 CSS에
 * 통째로 실려 이 페이지만을 위해 불러오기엔 무겁다).
 */
function Figure({ cell }: { cell: StatCell }) {
  const text = typeof cell === "string" ? cell : cell.label;
  const match = text.match(/[+-]?\d[\d,]*(?:\.\d+)?/);
  if (!match || match.index == null)
    return (
      <p className="text-ztmy-magenta text-2xl font-bold break-keep">
        <CellText cell={cell} />
      </p>
    );
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + match[0].length);
  return (
    <p className="text-ztmy-magenta flex items-baseline gap-1 break-keep">
      {before && (
        <span className="text-base font-semibold">{before.trim()}</span>
      )}
      <span
        className={cn(
          "font-extrabold tracking-tight",
          "text-4xl leading-none tabular-nums",
        )}
      >
        {match[0]}
      </span>
      {after && <span className="text-lg font-semibold">{after.trim()}</span>}
    </p>
  );
}

/**
 * 1위의 연도별 미니 막대(전체 순위 창 위쪽) — 한 가지 색(분홍) 세로 막대, 막대 사이 2px, 끝은
 * 각지게(rounded-t-tag). 위 줄엔 평소 가장 많았던 해를, 막대에 마우스를 올리거나 누르면
 * 그 해 값을 보여 준다. 가로축은 첫 해·마지막 해만 글자로. 화면 읽기 프로그램엔
 * 해마다 값을 목록으로 읽어 준다(sr-only).
 */
function TrendBars({
  trend,
  subject,
}: {
  trend: StatTrend;
  /** 무엇의 흐름인지(1위 이름) — 그래프 이름 앞에 */
  subject: string;
}) {
  const text = useI18n({ stats: statsDict }).t.stats.view;
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...trend.points.map((point) => point.value));
  if (trend.points.length < 2) return null;
  const peakIndex = trend.points.reduce(
    (best, point, index) =>
      point.value > trend.points[best].value ? index : best,
    0,
  );
  const highlightIndex = trend.highlight
    ? trend.points.findIndex((point) => point.label === trend.highlight)
    : -1;
  const focus =
    trend.points[active ?? (highlightIndex >= 0 ? highlightIndex : peakIndex)];

  return (
    <figure className="flex flex-col gap-1.5">
      <figcaption className="flex items-baseline justify-between gap-2 text-sm">
        <span className="min-w-0 truncate text-white/55">
          {text.trendTitle(subject, trend.label)}
        </span>
        <span aria-hidden className="shrink-0 text-white/80 tabular-nums">
          {text.trendPoint(focus.label, focus.value, trend.unit)}
        </span>
      </figcaption>
      <div
        aria-hidden
        className="flex h-12 items-end gap-0.5"
        onMouseLeave={() => setActive(null)}
      >
        {trend.points.map((point, index) => (
          <span
            key={point.label}
            onMouseEnter={() => setActive(index)}
            onClick={() => setActive(index)}
            title={text.trendPoint(point.label, point.value, trend.unit)}
            // 마우스 대상은 막대보다 크게(칸 전체 높이).
            className="flex h-full min-w-0 flex-1 cursor-default items-end"
          >
            <span
              className={cn(
                "rounded-t-tag block w-full transition-opacity",
                point.value === 0 ? "bg-white/10" : "bg-ztmy-pink",
                active != null && active !== index && "opacity-50",
                highlightIndex >= 0 &&
                  active == null &&
                  index !== highlightIndex &&
                  "opacity-50",
              )}
              style={{
                // 0인 해도 바닥선이 보이게 2px.
                height: point.value === 0 ? 2 : `${(point.value / max) * 100}%`,
              }}
            />
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="flex justify-between text-sm text-white/55 tabular-nums"
      >
        <span>{trend.points[0].label}</span>
        <span>{trend.points.at(-1)!.label}</span>
      </div>
      <ul className="sr-only">
        {trend.points.map((point) => (
          <li key={point.label}>
            {text.trendPoint(point.label, point.value, trend.unit)}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** 이름 — 상세 페이지가 있으면 링크(목록→상세와 같은 화면 전환). */
function RowName({ row, className }: { row: StatRow; className?: string }) {
  const base = cn("min-w-0 truncate", className);
  if (!row.href)
    return (
      <span className={base} title={row.name}>
        {row.name}
      </span>
    );
  return (
    <Link
      href={row.href}
      title={row.name}
      className={cn(
        base,
        "rounded-control transition-colors hover:text-white hover:underline hover:decoration-white/40 hover:underline-offset-4",
        FOCUS_RING,
      )}
    >
      {row.name}
    </Link>
  );
}

/** 전체 순위표를 받아 그린다(받는 동안·실패 안내 포함). */
function FullTable({ record }: { record: StatRecord }) {
  const { lang, t } = useI18n({ stats: statsDict });
  const text = t.stats.view;
  const [rows, setRows] = useState<StatRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadTables(lang).then(
      (tables) => !cancelled && setRows(tables[record.id] ?? record.rows),
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [record, attempt, lang]);

  if (failed)
    return (
      <p role="status" className="py-10 text-center text-sm text-white/60">
        {text.loadFailed}{" "}
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((value) => value + 1);
          }}
          className={cn(
            "rounded-control text-white underline decoration-white/40 underline-offset-4",
            FOCUS_RING,
          )}
        >
          {text.retry}
        </button>
      </p>
    );
  if (!rows)
    return (
      <p role="status" className="py-10 text-center text-sm text-white/55">
        {text.loading}
      </p>
    );
  return <RecordTable record={record} rows={rows} />;
}

/**
 * 순위표 한 칸 — 공연 칸은 날짜를 위 작은 줄(옅게), 공연 이름을 아래 줄로 나누고,
 * 공연 상세가 있으면 이름이 링크(이름 칸 RowName과 같은 모양).
 */
function CellText({ cell }: { cell: StatCell }) {
  if (typeof cell === "string") return cell;
  return (
    <>
      <span className="block text-sm text-white/55">{cell.date}</span>
      {cell.href ? (
        <Link
          href={cell.href}
          className={cn(
            "rounded-control block transition-colors hover:text-white hover:underline hover:decoration-white/40 hover:underline-offset-4",
            FOCUS_RING,
          )}
        >
          {cell.label}
        </Link>
      ) : (
        <span className="block">{cell.label}</span>
      )}
    </>
  );
}

/** 검색칸을 보여 줄 최소 줄 수 — 몇 줄 안 되는 표엔 두지 않는다. */
const SEARCH_MIN_ROWS = 10;

/**
 * 전체 순위표 — 위에 검색칸(이름·원제·날짜·도시), 열 이름을 누르면 그 열로 정렬
 * (값 열은 큰 것부터, 다시 누르면 뒤집기 — table-sort.ts). 태블릿 이상은 표(넓지
 * 않으면 표만 가로로 넘김), 모바일은 구분선 줄마다 칸 이름: 값. 1~3위 순위는 마젠타.
 */
function RecordTable({
  record,
  rows,
}: {
  record: StatRecord;
  rows: StatRow[];
}) {
  const { lang, t } = useI18n({ stats: statsDict });
  const text = t.stats.view;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const shownRows = sortRows(filterRows(rows, query), sort, lang);
  const headers: { column: SortColumn; label: string }[] = [
    { column: "rank", label: text.rank },
    { column: "name", label: text.name },
    ...record.columns.map((label, index) => ({ column: index, label })),
  ];

  return (
    <div className="flex flex-col gap-3">
      {rows.length >= SEARCH_MIN_ROWS && (
        <div className="group relative">
          <SearchIcon className="group-focus-within:text-ztmy-magenta pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-white/55 transition-colors" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // 글자가 있으면 Esc는 글자만 지우고 창은 그대로(use-dialog-focus가
              // preventDefault를 보고 닫지 않는다).
              if (
                event.key === "Escape" &&
                query &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                setQuery("");
              }
            }}
            aria-label={text.searchLabel(record.title)}
            placeholder={text.searchPlaceholder}
            className={cn(
              // 모바일 Safari 확대를 막으려고 text-base 이상.
              "rounded-control h-11 w-full border border-white/15 bg-black/40 pr-3 pl-10 text-base text-white transition-colors placeholder:text-white/45 hover:border-white/30",
              "focus:border-ztmy-magenta/70 focus:ring-ztmy-magenta/15 focus:ring-4 focus:outline-none",
            )}
          />
        </div>
      )}
      {/* 모바일은 표 머리칸이 없어 정렬 기준을 칩 줄로 고른다 */}
      <div
        role="group"
        aria-label={text.sortGroup}
        className="tablet:hidden flex flex-wrap gap-1.5"
      >
        {headers.map((header) => (
          <SortButton
            key={String(header.column)}
            header={header}
            sort={sort}
            onSort={(column) => setSort(nextSort(sort, column))}
            chip
          />
        ))}
      </div>

      {/* 안내 영역은 늘 두고 글자만 바꾼다 — 검색어와 함께 처음 생기면 화면 읽기
          프로그램이 첫 안내를 놓친다. */}
      <p role="status" className="text-sm text-white/55 empty:hidden">
        {query
          ? shownRows.length > 0
            ? text.found(shownRows.length)
            : text.notFound
          : ""}
      </p>

      {/* 모바일 — 표 대신 구분선 줄(칸 이름: 값) */}
      <ol className="tablet:hidden flex flex-col">
        {shownRows.map((row) => (
          <li
            key={row.key}
            className="flex gap-3 border-b border-white/5 py-3 last:border-b-0"
          >
            <span
              className={cn(
                "w-6 shrink-0 text-right text-sm font-semibold tabular-nums",
                row.rank <= 3 ? "text-ztmy-magenta" : "text-white/55",
              )}
            >
              {row.rank}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <RowHead row={row} />
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                {row.cells.map((cell, index) => (
                  <div key={index} className="contents">
                    <dt className="text-white/50">{record.columns[index]}</dt>
                    <dd
                      className={cn(
                        "min-w-0 break-keep tabular-nums",
                        index === 0
                          ? "font-semibold text-white"
                          : "text-white/75",
                      )}
                    >
                      <CellText cell={cell} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ol>

      {/* 태블릿 이상 — 표 */}
      <div className="tablet:block -mx-4 hidden overflow-x-auto px-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/15 text-left text-white/55">
              {headers.map((header) => (
                <th
                  key={String(header.column)}
                  scope="col"
                  aria-sort={
                    sort.column === header.column
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className="py-1 pr-3 font-medium whitespace-nowrap"
                >
                  <SortButton
                    header={header}
                    sort={sort}
                    onSort={(column) => setSort(nextSort(sort, column))}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row) => (
              <tr key={row.key} className="border-b border-white/5 align-top">
                <td
                  className={cn(
                    "py-2 pr-3 font-semibold tabular-nums",
                    row.rank <= 3 ? "text-ztmy-magenta" : "text-white/55",
                  )}
                >
                  {row.rank}
                </td>
                <td className="min-w-40 py-2 pr-3">
                  <RowHead row={row} />
                </td>
                {row.cells.map((cell, index) => (
                  <td
                    key={index}
                    className={cn(
                      "py-2 pr-3 tabular-nums",
                      index === 0
                        ? "font-semibold whitespace-nowrap text-white"
                        : "min-w-24 break-keep text-white/70",
                    )}
                  >
                    <CellText cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** 순위표 줄의 이름 칸 — 그림(있으면) + 이름(링크) + 아래 작은 줄. */
function RowHead({ row }: { row: StatRow }) {
  return (
    <span className="flex items-center gap-2">
      {row.image && (
        <ThumbImage
          src={row.image}
          displayWidth={32}
          className="rounded-card size-8 shrink-0 bg-black/40 object-cover"
        />
      )}
      <span className="min-w-0">
        <RowName
          row={row}
          className="block font-medium break-keep whitespace-normal text-white"
        />
        {row.sub && (
          <span className="block text-sm break-keep text-white/50">
            {row.sub}
          </span>
        )}
      </span>
    </span>
  );
}

/**
 * 정렬 버튼 — 표 머리칸(chip 아님)이나 모바일 정렬 줄(chip)에. 지금 정렬 중인
 * 열엔 방향 화살표(↑ 작은 것부터, ↓ 큰 것부터).
 */
function SortButton({
  header,
  sort,
  onSort,
  chip = false,
}: {
  header: { column: SortColumn; label: string };
  sort: SortState;
  onSort: (column: SortColumn) => void;
  chip?: boolean;
}) {
  const text = useI18n({ stats: statsDict }).t.stats.view;
  const active = sort.column === header.column;
  const arrow = active ? (sort.direction === "asc" ? "↑" : "↓") : null;
  return (
    <button
      type="button"
      onClick={() => onSort(header.column)}
      aria-pressed={chip ? active : undefined}
      className={cn(
        chip
          ? cn(FILTER_CHIP_CLASS, active && ACTIVE_FILTER_CHIP_CLASS)
          : cn(
              "rounded-control -mx-1 inline-flex items-center gap-1 px-1 py-1 transition-colors hover:text-white",
              active && "text-white",
              FOCUS_RING,
            ),
      )}
    >
      {header.label}
      {arrow && <span aria-hidden>{arrow}</span>}
      {/* 칩은 aria-pressed만으론 방향을 알 수 없어 화면 읽기용으로 덧붙인다(표 머리칸은 aria-sort) */}
      {chip && active && (
        <span className="sr-only">
          {sort.direction === "asc" ? text.ascending : text.descending}
        </span>
      )}
    </button>
  );
}
