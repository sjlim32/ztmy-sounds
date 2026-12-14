"use client";

import { useState } from "react";
import { ThumbImage } from "@/components/ThumbImage";
import { cn } from "@/lib/utils";
import {
  FOCUS_RING,
  SOFT_PRIMARY_BUTTON_CLASS,
} from "@/components/button-styles";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import {
  groupUnitsByYear,
  type UnitGroup,
} from "@/features/zutopia/attendance/picker-groups";
import { formatDateWithWeekday } from "./date-format";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { unitDetail } from "@/features/zutopia/attendance/localize";

function Thumb({ src, size }: { src: string | null; size: "md" | "sm" }) {
  const box = size === "md" ? "size-12" : "size-9";
  return src ? (
    <ThumbImage
      src={src}
      displayWidth={size === "md" ? 48 : 36}
      className={cn(box, "rounded-card shrink-0 bg-black/40 object-cover")}
    />
  ) : (
    <span
      aria-hidden
      className={cn(box, "rounded-card block shrink-0 bg-white/5")}
    />
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <ChevronDownIcon
      className={cn(
        "size-4 shrink-0 text-white/50 transition-transform",
        !open && "-rotate-90",
      )}
    />
  );
}

function toggleIn(set: ReadonlySet<string>, key: string) {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

/**
 * 공연 체크 — 실제로 간 공연일을 하나씩 체크한다. 해 → 투어·공연 묶음 → 공연일
 * 순으로 나누고, 해와 묶음은 각각 접을 수 있다. 처음엔 가장 최근 해와 체크가
 * 있는 해만 펼친다(창을 열 때 정함 — 체크를 풀어도 갑자기 접히지 않게).
 * 묶음 머리에 투어·공연 대표 그림, 공연일마다 그림이 따로 있으면 줄에도 작게.
 */
export function AttendPicker({
  units,
  attended,
  ready,
  onToggle,
  onSetMany,
  onOpenImport,
  onDone,
}: {
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  ready: boolean;
  onToggle: (id: string) => void;
  /** 묶음 전체 체크(true)·해제(false) */
  onSetMany: (ids: string[], checked: boolean) => void;
  /** 다른 기기 기록 불러오기(공유 창 열기) */
  onOpenImport: () => void;
  /** 있으면 창 아래에 붙은 "완료" 버튼(체크 1개 이상일 때 켜짐) */
  onDone?: () => void;
}) {
  const { lang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.picker;
  const years = groupUnitsByYear(units, lang);
  const [openYears, setOpenYears] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        years
          .filter(
            (year, index) =>
              index === 0 || year.unitIds.some((id) => attended.has(id)),
          )
          .map((year) => year.year),
      ),
  );
  const [closedGroups, setClosedGroups] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const countChecked = (ids: string[]) =>
    ids.filter((id) => attended.has(id)).length;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-white/60">
        {text.intro}
        <br />
        {text.storageNote}
      </p>
      <button
        type="button"
        onClick={onOpenImport}
        className={cn(
          "rounded-control self-start text-sm text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white",
          FOCUS_RING,
        )}
      >
        {text.importPrompt}
      </button>
      {years.map((year) => {
        const open = openYears.has(year.year);
        const checked = countChecked(year.unitIds);
        return (
          <section key={year.year}>
            <h3 className="bg-background sticky top-0 z-10 -mx-4 px-4">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenYears((set) => toggleIn(set, year.year))}
                className={cn(
                  "rounded-control flex w-full items-center gap-2 py-2.5 text-left",
                  FOCUS_RING,
                )}
              >
                <Chevron open={open} />
                <span className="font-mono text-lg font-semibold tracking-wider text-white">
                  {year.year}
                </span>
                {/* 연도 바로 옆에 그해 체크 수 / 공연일 수(묶음 머리의 3/12와 같은 읽기) */}
                <span className="text-sm text-white/50 tabular-nums">
                  {ready && (
                    <>
                      <span
                        className={cn(
                          "font-semibold",
                          checked > 0 ? "text-ztmy-magenta" : "text-white/55",
                        )}
                      >
                        {text.checkedCount(checked)}
                      </span>
                      {" / "}
                    </>
                  )}
                  {text.yearUnits(year.unitIds.length)}
                </span>
              </button>
            </h3>
            {open && (
              <div className="flex flex-col gap-2 pb-2">
                {year.groups.map((group) => (
                  <GroupCard
                    key={group.key}
                    group={group}
                    open={!closedGroups.has(group.key)}
                    onToggleOpen={() =>
                      setClosedGroups((set) => toggleIn(set, group.key))
                    }
                    attended={attended}
                    ready={ready}
                    onToggle={onToggle}
                    onSetMany={onSetMany}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
      {onDone && (
        // 목록 끝이 아니라 창 아래에 붙여 둔다(스크롤해도 보이게).
        <div className="bg-background sticky bottom-0 z-10 -mx-4 -mb-8 px-4 pt-2 pb-4">
          <button
            type="button"
            onClick={onDone}
            disabled={!ready || attended.size === 0}
            className={cn(SOFT_PRIMARY_BUTTON_CLASS, "w-full py-3 text-base")}
          >
            {text.done}
          </button>
        </div>
      )}
    </div>
  );
}

function GroupCard({
  group,
  open,
  onToggleOpen,
  attended,
  ready,
  onToggle,
  onSetMany,
}: {
  group: UnitGroup;
  open: boolean;
  onToggleOpen: () => void;
  attended: ReadonlySet<string>;
  ready: boolean;
  onToggle: (id: string) => void;
  onSetMany: (ids: string[], checked: boolean) => void;
}) {
  const { lang, t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance.picker;
  const allChecked = group.units.every((unit) => attended.has(unit.id));
  const checkedCount = group.units.filter((unit) =>
    attended.has(unit.id),
  ).length;
  return (
    <div className="rounded-card overflow-hidden border border-white/10">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggleOpen}
        className={cn(
          "flex w-full items-center gap-3 bg-white/5 px-3 py-2 text-left transition-colors hover:bg-white/8",
          open && "border-b border-white/10",
          FOCUS_RING,
        )}
      >
        <Thumb src={group.imageUrl} size="md" />
        <span className="min-w-0 flex-1 text-base leading-snug font-semibold text-white">
          {group.title}
        </span>
        {ready && (
          <span
            className={cn(
              "shrink-0 text-sm tabular-nums",
              checkedCount > 0 ? "text-white" : "text-white/55",
            )}
          >
            {checkedCount}/{group.units.length}
          </span>
        )}
        <Chevron open={open} />
      </button>
      {open && (
        <ul className="divide-y divide-white/5">
          {group.units.length > 1 && (
            <li>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors hover:bg-white/5">
                <input
                  type="checkbox"
                  checked={ready && allChecked}
                  disabled={!ready}
                  ref={(input) => {
                    if (input)
                      input.indeterminate =
                        ready && checkedCount > 0 && !allChecked;
                  }}
                  onChange={() =>
                    onSetMany(
                      group.units.map((unit) => unit.id),
                      !allChecked,
                    )
                  }
                  className="accent-ztmy-magenta size-5 shrink-0"
                />
                <span className="text-sm font-medium text-white/80">
                  {text.groupAll(group.units.length)}
                </span>
              </label>
            </li>
          )}
          {group.units.map((unit) => {
            const checked = attended.has(unit.id);
            const ownImage =
              unit.imageUrl && unit.imageUrl !== group.imageUrl
                ? unit.imageUrl
                : null;
            return (
              <li key={unit.id}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors hover:bg-white/5",
                    checked && "bg-white/8",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={ready && checked}
                    disabled={!ready}
                    onChange={() => onToggle(unit.id)}
                    className="accent-ztmy-magenta size-5 shrink-0"
                  />
                  {ownImage && <Thumb src={ownImage} size="sm" />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-sm text-white">
                      {formatDateWithWeekday(unit.date, lang)}
                    </span>
                    <span className="block truncate text-sm text-white/60">
                      {unitDetail(unit, lang, " · ")}
                    </span>
                  </span>
                  {/* 세트리스트가 아예 없으면 "준비 중", 투어 공통 곡만 있고 그날
                  선택곡을 모르면(commonOnly) 제보를 부탁한다. */}
                  {(unit.songIds.length === 0 || unit.commonOnly) && (
                    <span className="shrink-0 text-sm text-white/55">
                      {unit.songIds.length === 0
                        ? text.setlistPending
                        : text.pickNeeded}
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
