"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { livesDict } from "@/i18n/dictionaries/lives";
import { zutopiaDict } from "@/i18n/dictionaries/zutopia";
import { localizedHref } from "@/i18n/locales";
import type { LivesDictionary } from "@/i18n/dictionaries/lives/ko";
import { displayCity } from "@/features/zutopia/lives/region";
import { useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { ThumbImage } from "@/components/ThumbImage";
import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  FilterToolbar,
  ToolbarSelect,
} from "@/features/zutopia/components/FilterToolbar";
import {
  FilterPanel,
  FilterToggleRow,
  SortFilterBar,
  type SortFilterOption,
} from "@/features/zutopia/components/SortFilterBar";
import { GridIcon } from "@/components/icons/GridIcon";
import { ListIcon } from "@/components/icons/ListIcon";
import { VisitBadge } from "@/features/zutopia/lives/VisitBadge";
import {
  CANCELED_TEXT_CLASS,
  LIVE_TAG_CLASS,
  LIVE_TAG_TONE,
} from "@/features/zutopia/lives/surface";
import {
  useListViewMode,
  type ListViewMode,
} from "@/features/zutopia/lives/useListViewMode";
import { posterTransitionName } from "@/features/zutopia/lives/poster-transition";
import {
  ENTRY_TYPE_DOT,
  ENTRY_TYPE_TAG,
  liveEntryTitle,
  ENTRY_TYPE_ORDER,
  type ZutopiaEntry,
  type ZutopiaEntryType,
} from "@/features/zutopia/types";

type SortBy = "year" | "format";
type FormatFilter = "all" | ZutopiaEntryType;

const SORT_VALUES: SortBy[] = ["year", "format"];

// 고른 형식 칩은 마젠타 대신 그 종류 색으로 옅게 칠한다 — 포스터 위 종류
// 태그와 같은 색이라 필터와 목록이 같은 색으로 읽힌다(마젠타는 내한 전용).
const FORMAT_ACTIVE_CLASS: Record<ZutopiaEntryType, string> = {
  tour: "border-ztmy-sky/80 bg-ztmy-sky/15 text-white hover:border-ztmy-sky",
  festival:
    "border-ztmy-purple bg-ztmy-purple/30 text-white hover:border-ztmy-purple",
  concert:
    "border-ztmy-pink/80 bg-ztmy-pink/15 text-white hover:border-ztmy-pink",
};

function viewOptions(text: LivesDictionary): SortFilterOption<ListViewMode>[] {
  return [
    {
      value: "card",
      label: text.list.card,
      icon: <GridIcon className="h-4 w-4" />,
    },
    {
      value: "list",
      label: text.list.list,
      icon: <ListIcon className="h-4 w-4" />,
    },
  ];
}

const ALL_YEAR = "all";
// 연도를 모르는 공연 묶음의 키(이름은 사전 lives.list.others).
const OTHERS_KEY = "others";

function entryYear(entry: ZutopiaEntry): string | null {
  return entry.startDate ? entry.startDate.slice(0, 4) : null;
}

/**
 * 상세로 들어갔다가 목록으로 돌아왔을 때 복원할 상태(필터 + 스크롤 위치).
 * /zutopia는 window가 아니라 ZutopiaScrollArea의 <main>이 스크롤되는 구조라
 * (docs/RULES.md) 브라우저 기본 스크롤 복원이 동작하지 않고, 필터도 로컬
 * state라 언마운트되면 사라진다 — 그래서 항목 클릭 시점에 직접 저장해 둔다.
 * ZUTOPIA는 경로가 바뀌면 맨 위로 되돌리지만(ZutopiaScrollArea, layout
 * effect), 이 복원은 그 뒤(passive effect)에 돌아서 공연 목록만 예외가 된다.
 *
 * 복귀 경로가 둘이라 popstate 감지가 아니라 "저장 → 다음 마운트에서 한 번
 * 소비" 방식을 쓴다: 브라우저 뒤로가기(그리고 바로 전이 목록일 때의 MO 헤더
 * 뒤로가기)는 router.back()(popstate)이지만, PC·MO 헤더 뒤로가기(getParentPage)와
 * PC 헤더의 "공연" 탭(ZutopiaHeaderNav)은 목록으로 가는 일반 Link(push)라서다.
 */
interface ListSnapshot {
  sortBy: SortBy;
  formatFilter: FormatFilter;
  yearFilter: string;
  hideOnline?: boolean;
  scrollTop: number;
}

function snapshotKey(categorySlug: string) {
  return `zutopia-list-snapshot:${categorySlug}`;
}

// 이 모듈이 브라우저에서 한 번이라도 마운트됐는지. 첫 마운트는 정적
// export HTML의 hydration일 수 있어(첫 렌더가 서버 HTML과 같아야 함) 첫
// 렌더엔 저장값을 쓰지 않고, 마운트 effect에서 뒤늦게 적용한다 — 상세에서
// 새로고침한 뒤 뒤로 오거나, 모바일 브라우저가 탭을 다시 불러와 목록이 전체
// 로드로 열리는 경우. 클라이언트 이동으로 목록이 다시 마운트될 땐 이미 true라
// 첫 렌더부터 저장값으로 그린다.
let hasMountedOnClient = false;

function readSnapshot(categorySlug: string): ListSnapshot | null {
  try {
    const raw = sessionStorage.getItem(snapshotKey(categorySlug));
    return raw ? (JSON.parse(raw) as ListSnapshot) : null;
  } catch {
    return null;
  }
}

function clearSnapshot(categorySlug: string) {
  try {
    sessionStorage.removeItem(snapshotKey(categorySlug));
  } catch {
    // 저장소를 못 쓰는 환경이면 애초에 저장된 것도 없다.
  }
}

function saveSnapshot(categorySlug: string, snapshot: ListSnapshot) {
  try {
    sessionStorage.setItem(snapshotKey(categorySlug), JSON.stringify(snapshot));
  } catch {
    // 저장소를 못 쓰는 환경(시크릿 모드 등)이면 복원만 포기한다.
  }
}

interface EntryGroup {
  key: string;
  label: string;
  entries: ZutopiaEntry[];
}

/**
 * /zutopia/lives 목록 — 곡·앨범 목록과 같은 필터 카드(FilterPanel)에 형식·
 * 연도·정렬·보기 줄을 쌓고, 오른쪽 위에 결과 개수(+ 필터 초기화).
 * 이전엔 ZutopiaCategoryTabs가 모든 항목을 탭 버튼으로 나열했는데, 투어가
 * 추가되며 항목 수가 계속 늘어날 예정이라 그 방식은 확장성이 없어 제거하고
 * 이 필터 UI로 대체했다([category]/layout.tsx 참고).
 *
 * lives/tours 구분 없이 하나의 ZutopiaEntry 목록으로 이미 합쳐져 들어온다
 * (registry.ts의 getLiveEntries 참고) — 여기서는 그 type 필드로만 형식을
 * 구분한다.
 */
export function LiveListView({
  categorySlug,
  entries,
}: {
  categorySlug: string;
  entries: ZutopiaEntry[];
}) {
  const { lang, t } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  const text = t.lives;
  // useState 초기값은 StrictMode에서 두 번 호출될 수 있어 읽기만 하고,
  // 한 번만 소비되도록 지우는 건 아래 마운트 effect에서 한다.
  const [initialSnapshot] = useState(() =>
    hasMountedOnClient ? readSnapshot(categorySlug) : null,
  );
  const [sortBy, setSortBy] = useState<SortBy>(
    initialSnapshot?.sortBy ?? "year",
  );
  const [formatFilter, setFormatFilter] = useState<FormatFilter>(
    initialSnapshot?.formatFilter ?? "all",
  );
  const [yearFilter, setYearFilter] = useState(
    initialSnapshot?.yearFilter ?? ALL_YEAR,
  );
  // 온라인 공연 빼고 보기 — 켜면 형식·연도 개수와 결과 모두 온라인 공연을 뺀다.
  const [hideOnline, setHideOnline] = useState(
    initialSnapshot?.hideOnline ?? false,
  );
  const [viewMode, setViewMode] = useListViewMode();
  const onlineCount = useMemo(
    () => entries.filter((entry) => entry.online).length,
    [entries],
  );
  const pool = useMemo(
    () => (hideOnline ? entries.filter((entry) => !entry.online) : entries),
    [entries, hideOnline],
  );

  const rootRef = useRef<HTMLDivElement>(null);
  // 복원할 스크롤 위치 — 필터를 적용한 목록이 그려진 뒤에 스크롤한다.
  const [pendingScrollTop, setPendingScrollTop] = useState(
    initialSnapshot?.scrollTop ?? null,
  );

  useEffect(() => {
    const isHydration = !hasMountedOnClient;
    hasMountedOnClient = true;
    const late = isHydration ? readSnapshot(categorySlug) : null;
    clearSnapshot(categorySlug);
    if (!late) return;
    /* eslint-disable react-hooks/set-state-in-effect -- 정적 HTML과 첫 렌더를 맞춘 뒤에만 브라우저 저장값을 적용할 수 있다. */
    setSortBy(late.sortBy);
    setFormatFilter(late.formatFilter);
    setYearFilter(late.yearFilter);
    setHideOnline(late.hideOnline ?? false);
    setPendingScrollTop(late.scrollTop);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [categorySlug]);

  // passive effect라 ZutopiaScrollArea의 "경로가 바뀌면 맨 위로"(layout
  // effect)보다 늦게 돌아 덮어쓰이지 않는다. <main>의 scroll-smooth 때문에
  // instant를 명시한다.
  useEffect(() => {
    if (pendingScrollTop === null) return;
    rootRef.current
      ?.closest("main")
      ?.scrollTo({ top: pendingScrollTop, behavior: "instant" });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 한 번 스크롤한 뒤 비운다.
    setPendingScrollTop(null);
  }, [pendingScrollTop]);

  const handleEntryClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭/창으로 여는 클릭은 이 탭이 목록을 떠나지 않으니 저장하지 않는다.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return;
    saveSnapshot(categorySlug, {
      sortBy,
      formatFilter,
      yearFilter,
      hideOnline,
      scrollTop: rootRef.current?.closest("main")?.scrollTop ?? 0,
    });
  };

  // 형식 칩 개수는 고른 연도 안에서 센다 — 눌렀을 때 몇 개가 나오는지 미리 보이게.
  const formatCounts = useMemo(() => {
    const counts: Record<FormatFilter, number> = {
      all: 0,
      tour: 0,
      festival: 0,
      concert: 0,
    };
    for (const entry of pool) {
      if (yearFilter !== ALL_YEAR && entryYear(entry) !== yearFilter) continue;
      counts.all++;
      if (entry.type) counts[entry.type]++;
    }
    return counts;
  }, [pool, yearFilter]);

  // 연도 칩 — 고른 형식에 해당 공연이 없는 해는 흐리게(누를 수 없게).
  const years = useMemo(() => {
    const all = new Set<string>();
    const inFormat = new Set<string>();
    for (const entry of entries) {
      const year = entryYear(entry);
      if (!year) continue;
      all.add(year);
      if (
        (formatFilter === "all" || entry.type === formatFilter) &&
        !(hideOnline && entry.online)
      )
        inFormat.add(year);
    }
    return [...all]
      .sort((a, b) => b.localeCompare(a))
      .map((year) => ({ year, empty: !inFormat.has(year) }));
  }, [entries, formatFilter, hideOnline]);

  const formatOptions = useMemo<SortFilterOption<FormatFilter>[]>(
    () =>
      (["all", ...ENTRY_TYPE_ORDER] as const).map((option) => ({
        value: option,
        label: option === "all" ? text.list.all : t.zutopia.entryType[option],
        count: formatCounts[option],
        disabled: formatCounts[option] === 0,
        ...(option !== "all" && {
          dotClassName: ENTRY_TYPE_DOT[option],
          activeClassName: FORMAT_ACTIVE_CLASS[option],
        }),
      })),
    [formatCounts, text, t],
  );

  const yearOptions = useMemo<SortFilterOption<string>[]>(
    () => [
      { value: ALL_YEAR, label: text.list.all },
      ...years.map(({ year, empty }) => ({
        value: year,
        label: year,
        disabled: empty,
      })),
    ],
    [years, text],
  );

  const isFiltered =
    formatFilter !== "all" || yearFilter !== ALL_YEAR || hideOnline;

  const filtered = useMemo(
    () =>
      pool.filter(
        (entry) =>
          (formatFilter === "all" || entry.type === formatFilter) &&
          (yearFilter === ALL_YEAR || entryYear(entry) === yearFilter),
      ),
    [pool, formatFilter, yearFilter],
  );

  const groups = useMemo<EntryGroup[]>(() => {
    if (sortBy === "format") {
      return ENTRY_TYPE_ORDER.map((type) => ({
        key: type,
        label: t.zutopia.entryType[type],
        entries: filtered.filter((entry) => entry.type === type),
      })).filter((group) => group.entries.length > 0);
    }

    const byYear = new Map<string, ZutopiaEntry[]>();
    for (const entry of filtered) {
      const year = entryYear(entry) ?? OTHERS_KEY;
      const bucket = byYear.get(year) ?? [];
      bucket.push(entry);
      byYear.set(year, bucket);
    }
    return [...byYear.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([year, yearEntries]) => ({
        key: year,
        label:
          year === OTHERS_KEY ? text.list.others : text.list.yearGroup(year),
        entries: yearEntries,
      }));
  }, [filtered, sortBy, text, t]);

  return (
    <div ref={rootRef} className="flex flex-col gap-6">
      {/* 곡 목록과 같은 한 줄 툴바 — 묶기·보기는 밖에, 형식·연도·온라인은 "필터 n"으로 펼친다. */}
      <FilterToolbar
        controls={
          <>
            <ToolbarSelect
              label={text.list.groupBy}
              value={sortBy}
              options={SORT_VALUES.map((value) => ({
                value,
                label: text.list.group[value],
              }))}
              onChange={setSortBy}
            />
            <SortFilterBar
              label={text.list.view}
              groupLabel={text.list.viewGroup}
              options={viewOptions(text)}
              value={viewMode}
              onChange={setViewMode}
            />
          </>
        }
        changedCount={
          Number(formatFilter !== "all") +
          Number(yearFilter !== ALL_YEAR) +
          Number(hideOnline)
        }
        summary={text.list.count(filtered.length)}
        panel={
          <FilterPanel
            onReset={
              isFiltered
                ? () => {
                    setFormatFilter("all");
                    setYearFilter(ALL_YEAR);
                    setHideOnline(false);
                  }
                : undefined
            }
            filters={
              <>
                <SortFilterBar
                  label={text.list.format}
                  options={formatOptions}
                  value={formatFilter}
                  onChange={setFormatFilter}
                  compact
                />
                <SortFilterBar
                  label={text.list.year}
                  options={yearOptions}
                  value={yearFilter}
                  onChange={setYearFilter}
                  compact
                />
                {onlineCount > 0 && (
                  // 누르면 온라인 공연을 결과에서 뺀다(형식·연도 개수도).
                  <FilterToggleRow
                    label={text.list.online}
                    toggles={[
                      {
                        label: text.list.exclude,
                        active: hideOnline,
                        onToggle: () => setHideOnline(!hideOnline),
                        count: onlineCount,
                      },
                    ]}
                  />
                )}
              </>
            }
          />
        }
      />

      {groups.length === 0 ? (
        <p className={cn("text-base text-white/50", "tablet:text-lg")}>
          {text.list.noMatch}
        </p>
      ) : (
        // 그룹 사이는 카드 사이보다 훨씬 넓게 띄워, 연도가 바뀌는 지점이 바로 보이게 한다.
        // 필터·묶음·보기를 바꾸면 key가 바뀌어 새 결과가 살짝 올라오며 나타난다.
        <div
          key={`${formatFilter}-${yearFilter}-${hideOnline}-${sortBy}-${viewMode}`}
          className={cn(
            "animate-content-in flex flex-col gap-10",
            "tablet:gap-14",
          )}
        >
          {groups.map((group) => (
            <section
              key={group.key}
              aria-labelledby={`live-group-${group.key}`}
              className={cn("flex flex-col gap-4", "tablet:gap-5")}
            >
              {/* 연도(형식) 제목 + 개수 + 남은 폭을 채우는 가로선 — 선이 그룹의
            시작을 끊어 줘서, 카드가 이어지는 그리드 안에서도 경계가 분명하다. */}
              <div className="flex items-baseline gap-3">
                <h2
                  id={`live-group-${group.key}`}
                  className={cn(
                    "text-xl font-bold text-white tabular-nums",
                    "tablet:text-2xl",
                  )}
                >
                  {group.label}
                </h2>
                <span className="text-sm text-white/50 tabular-nums">
                  {text.list.count(group.entries.length)}
                </span>
                <span
                  aria-hidden
                  className="h-px flex-1 self-center bg-white/15"
                />
              </div>
              {viewMode === "list" ? (
                // 줄마다 카드 대신 구분선 줄(곡 목록과 같은 모양). PC 두 열은 격자라 같은 줄끼리
                // 높이가 맞는다.
                <ul className={cn("grid", "pc:grid-cols-2 pc:gap-x-6")}>
                  {group.entries.map((entry) => (
                    <li
                      key={entry.slug}
                      className="min-w-0 border-b border-white/10"
                    >
                      <LiveRow
                        entry={entry}
                        href={localizedHref(
                          `/zutopia/${categorySlug}/${entry.slug}`,
                          lang,
                        )}
                        onClick={handleEntryClick}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul
                  className={cn(
                    // 모바일도 2열 — 1열이면 정사각 카드 한 장이 화면을 다 차지해
                    // 목록을 훑기 어렵다. 3열은 카드 위 글자가 포스터를 덮어서 안 쓴다.
                    "grid grid-cols-2 gap-3",
                    "tablet:gap-4",
                    "pc:grid-cols-3",
                    "wide:grid-cols-4",
                  )}
                >
                  {group.entries.map((entry) => (
                    <li key={entry.slug}>
                      <LiveCard
                        entry={entry}
                        href={localizedHref(
                          `/zutopia/${categorySlug}/${entry.slug}`,
                          lang,
                        )}
                        onClick={handleEntryClick}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

interface LiveItemProps {
  entry: ZutopiaEntry;
  href: string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

/** 종류 태그 — 면 전체가 종류 색이라 색만으로 바로 구분된다. */
function EntryTypeTag({
  type,
  className,
}: {
  type: ZutopiaEntryType;
  className?: string;
}) {
  const { t } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  return (
    <span className={cn(LIVE_TAG_CLASS, ENTRY_TYPE_TAG[type], className)}>
      {t.zutopia.entryType[type]}
    </span>
  );
}

/**
 * 온라인 공연 태그 — 종류(투어 하늘·페스티벌 보라·콘서트 분홍)·내한(마젠타)과 겹치지
 * 않게 해(sun) 색 면. 온라인 공연은 종류 태그(콘서트·페스티벌) 대신 이것만 단다.
 */
function OnlineTag({ className }: { className?: string }) {
  const { t } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  return (
    <span
      className={cn(LIVE_TAG_CLASS, "bg-ztmy-sun text-black/85", className)}
    >
      {t.lives.list.onlineTag}
    </span>
  );
}

/** 공연 취소 태그 — 취소선과 같은 빨강(화면 읽기는 취소선을 못 읽어 글자로도 알린다). */
function CanceledTag({ className }: { className?: string }) {
  const { t } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  return (
    <span className={cn(LIVE_TAG_CLASS, LIVE_TAG_TONE.canceled, className)}>
      {t.lives.canceled}
    </span>
  );
}

/**
 * 목록 항목의 바깥 — 보통은 상세로 가는 링크, 취소된 공연(entry.canceled)은
 * 상세 페이지가 없어 누를 수 없는 칸.
 */
function ItemShell({
  entry,
  href,
  onClick,
  className,
  children,
}: LiveItemProps & { className: string; children: ReactNode }) {
  if (entry.canceled) {
    return <div className={className}>{children}</div>;
  }
  return (
    <Link href={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

/** 카드 보기 한 장 — 포스터가 주인공, 글자는 그 아래 세 줄. */
/**
 * 카드·행 제목 두 줄 — ko 한국어 제목 / 원제, ja 원제 하나, en 영어 제목 / 원제(다를 때만).
 */
function useEntryTitles(entry: ZutopiaEntry): {
  primary: string;
  secondary: string | null;
} {
  const { lang } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  const primary = liveEntryTitle(entry, lang);
  return { primary, secondary: primary !== entry.name ? entry.name : null };
}

function LiveCard({ entry, href, onClick }: LiveItemProps) {
  const canceled = !!entry.canceled;
  const { primary, secondary } = useEntryTitles(entry);
  return (
    <ItemShell
      entry={entry}
      href={href}
      onClick={onClick}
      className="group rounded-card flex flex-col gap-2 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
    >
      {/* 상세 페이지 포스터와 같은 이름 — 상세로 갈 때 이 그림이 그 자리로 이어지며 커진다. */}
      <ViewTransition
        name={posterTransitionName(entry.slug)}
        share="morph"
        default="none"
      >
        <div
          className={cn(
            "rounded-card shadow-card relative aspect-square overflow-hidden bg-black/30",
            // 내한 공연은 테두리와 그림 위 태그를 마젠타(홈의 내한 색)로 표시해
            // 목록에서 바로 눈에 띄게 한다.
            entry.visitOrdinal != null && "ring-ztmy-magenta ring-2",
          )}
        >
          {entry.thumbnail ? (
            <>
              {/* 정사각형이 아닌 포스터의 빈 칸을 같은 그림을 흐리게 깔아
            채운다 — 본 그림은 잘리지 않게 contain 그대로. 주소가 같아
            다운로드는 한 번이다. */}
              <ThumbImage
                src={entry.thumbnail}
                displayWidth={360}
                className="absolute inset-0 h-full w-full scale-125 object-cover blur-xl brightness-50"
              />
              <ThumbImage
                src={entry.thumbnail}
                displayWidth={360}
                alt={entry.name}
                className={cn(
                  "relative h-full w-full object-contain",
                  canceled
                    ? "opacity-40 grayscale"
                    : "transition-opacity group-hover:opacity-80",
                )}
              />
            </>
          ) : (
            <div className="h-full w-full bg-white/5" />
          )}
          {/* 종류·내한 태그를 그림 왼쪽 위에 나란히 — 상세 티켓 맨 위
        줄("콘서트 · 두 번째 내한")과 같은 순서. 종류 태그는 면
        전체가 종류 색이라 색만으로 바로 구분된다. 호버하면 포스터가
        온전히 보이게 태그를 숨긴다. */}
          {(entry.type ||
            entry.visitOrdinal != null ||
            entry.online ||
            canceled) && (
            <div
              className={cn(
                "absolute top-2 left-2 flex flex-wrap gap-1",
                !canceled &&
                  "transition-opacity duration-200 group-hover:opacity-0",
              )}
            >
              {canceled && <CanceledTag className="shadow-thumb" />}
              {entry.type && !entry.online && (
                <EntryTypeTag type={entry.type} className="shadow-thumb" />
              )}
              {entry.online && <OnlineTag className="shadow-thumb" />}
              {entry.visitOrdinal != null && (
                <VisitBadge
                  ordinal={entry.visitOrdinal}
                  className="shadow-thumb"
                />
              )}
            </div>
          )}
        </div>
      </ViewTransition>

      {/* 글자는 그림 아래에 세 줄로만 — 한국어 제목(가장 굵게, 두 줄까지), 원제(흐리게),
      날짜·도시. 겹쳐 놓으면 포스터 무늬에 묻혀 잘 안 읽힌다. */}
      <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
        <span
          className={cn(
            "line-clamp-2 text-sm leading-snug font-semibold break-keep transition-colors",
            "tablet:text-base",
            canceled
              ? CANCELED_TEXT_CLASS
              : "group-hover:text-ztmy-pink text-white",
          )}
        >
          {primary}
        </span>
        {secondary && (
          <span
            className={cn(
              "truncate text-xs",
              "tablet:text-sm",
              canceled ? CANCELED_TEXT_CLASS : "text-white/55",
            )}
          >
            {secondary}
          </span>
        )}
        {/* 날짜는 숫자 폭을 맞춰 또렷하게, 도시는 자리가 모자라면
        먼저 줄어든다. */}
        <EntryDateLine entry={entry} className="tablet:text-sm text-xs" />
      </div>
    </ItemShell>
  );
}

/** 날짜 · 도시 줄 — 카드·행 공용. 취소된 공연은 회색·빨간 취소선. */
function EntryDateLine({
  entry,
  className,
}: {
  entry: ZutopiaEntry;
  className: string;
}) {
  const { lang } = useI18n({ lives: livesDict, zutopia: zutopiaDict });
  const canceled = !!entry.canceled;
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-1.5 text-white/55",
        className,
      )}
    >
      <span
        className={cn(
          "shrink-0 font-medium whitespace-nowrap tabular-nums",
          canceled ? CANCELED_TEXT_CLASS : "text-white/85",
        )}
      >
        {entry.date}
      </span>
      {entry.city && (
        <>
          <span className="text-white/30">·</span>
          <span className={cn("truncate", canceled && CANCELED_TEXT_CLASS)}>
            {displayCity(entry.city, entry.cityOriginal, lang)}
          </span>
        </>
      )}
    </span>
  );
}

/**
 * 리스트 보기 한 줄 — 작은 썸네일 + 제목·날짜, 오른쪽에 종류·내한 태그. 많은
 * 공연을 빠르게 훑는 용도라 포스터는 작게만 둔다. 줄마다 카드를 두지 않고 구분선 줄(카드
 * 최소화) — 내한은 오른쪽 내한 태그로 보인다(테두리 강조 없음).
 */
function LiveRow({ entry, href, onClick }: LiveItemProps) {
  const canceled = !!entry.canceled;
  const { primary, secondary } = useEntryTitles(entry);
  return (
    <ItemShell
      entry={entry}
      href={href}
      onClick={onClick}
      className={cn(
        "group rounded-control flex items-center gap-3 px-1 py-2 transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
        !canceled && "hover:bg-white/5",
      )}
    >
      <ViewTransition
        name={posterTransitionName(entry.slug)}
        share="morph"
        default="none"
      >
        <div className="rounded-card relative h-14 w-14 shrink-0 overflow-hidden bg-black/30">
          {entry.thumbnail ? (
            <ThumbImage
              src={entry.thumbnail}
              displayWidth={56}
              className={cn(
                "h-full w-full object-cover",
                canceled && "opacity-40 grayscale",
              )}
            />
          ) : (
            <div className="h-full w-full bg-white/5" />
          )}
        </div>
      </ViewTransition>

      {/* 한국어 제목이 첫 줄(굵게), 원제가 둘째 줄(흐리게), 날짜·도시 — 카드 보기와 같은 순서.
      카드 면이 없으니 배경 위에서 읽히게 글자 그림자. */}
      <div className="drop-shadow-legible-sm flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "truncate text-sm font-semibold transition-colors",
            "tablet:text-base",
            canceled
              ? CANCELED_TEXT_CLASS
              : "group-hover:text-ztmy-pink text-white",
          )}
        >
          {primary}
        </span>
        {secondary && (
          <span
            className={cn(
              "truncate text-xs",
              "tablet:text-sm",
              canceled ? CANCELED_TEXT_CLASS : "text-white/55",
            )}
          >
            {secondary}
          </span>
        )}
        <EntryDateLine entry={entry} className="text-xs" />
      </div>

      {(entry.type ||
        entry.visitOrdinal != null ||
        entry.online ||
        canceled) && (
        <div className="flex shrink-0 flex-col items-end gap-1">
          {canceled && <CanceledTag />}
          {entry.type && !entry.online && <EntryTypeTag type={entry.type} />}
          {entry.online && <OnlineTag />}
          {entry.visitOrdinal != null && (
            <VisitBadge ordinal={entry.visitOrdinal} />
          )}
        </div>
      )}
    </ItemShell>
  );
}
