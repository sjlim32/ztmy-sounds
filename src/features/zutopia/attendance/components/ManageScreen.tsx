"use client";

import { cn } from "@/lib/utils";
import { SOFT_PRIMARY_BUTTON_CLASS } from "@/components/button-styles";
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { SharePanel, type PendingImport } from "./SharePanel";

/**
 * 참전 이력 관리 — 기록을 바꾸는 일을 한곳에: 백업·공유·불러오기(SharePanel).
 * 공연 체크 버튼은 위쪽 경로 줄 오른쪽(AttendanceView)에 있다. 이 화면에 들어온 뒤로 체크가 바뀌었으면
 * "이미지 다시 만들기"로 이어 준다.
 */
export function ManageScreen({
  units,
  attended,
  ready,
  checkedCount,
  pending,
  changed,
  onReplace,
  onImported,
  onPendingDone,
  onRemake,
}: {
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  ready: boolean;
  /** 지금 데이터에 있는 체크 수(사라진 공연은 빼고) */
  checkedCount: number;
  /** 공유 링크로 받은 기록(확인 전) */
  pending: PendingImport | null;
  /** 이 화면에 들어온 뒤로 체크가 바뀌었는지 */
  changed: boolean;
  onReplace: (ids: string[]) => void;
  onImported: (previous: string[], text: string) => void;
  onPendingDone: () => void;
  onRemake: () => void;
}) {
  const { t } = useI18n({ attendance: attendanceDict });
  return (
    <div className="flex flex-col gap-4">
      {changed && checkedCount > 0 && (
        <button
          type="button"
          onClick={onRemake}
          className={cn(
            SOFT_PRIMARY_BUTTON_CLASS,
            "tablet:self-start px-5 py-3 text-base",
          )}
        >
          {t.attendance.manage.changed}
        </button>
      )}
      <section
        aria-label={t.attendance.manage.panelLabel}
        className={cn("p-4", ZUTOPIA_SURFACE_CLASS)}
      >
        <SharePanel
          // 새 공유 코드가 오면 확인 화면을 새로 그린다
          key={pending ? pending.ids.join(",") : "none"}
          units={units}
          attended={attended}
          ready={ready}
          onReplace={onReplace}
          onImported={onImported}
          onPendingDone={onPendingDone}
          initialPending={pending}
        />
      </section>
    </div>
  );
}
