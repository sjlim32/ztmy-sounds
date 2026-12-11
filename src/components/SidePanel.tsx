"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import { usePresence } from "@/lib/use-presence";
import { GHOST_ICON_BUTTON_CLASS } from "@/components/button-styles";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * 옆에서 나오는 작업 창 — 태블릿 이상은 화면 오른쪽의 좁은 패널(나머지 화면은
 * 옅게 어두워질 뿐 그대로 보인다), 모바일은 아래에서 올라오는 시트. 바깥을
 * 누르거나 Esc로 닫는다. 열릴 때 닫기 버튼에 포커스, 닫히면 열었던 요소로
 * 돌려준다. 열려 있는 동안 Tab은 창 안에서만 돈다. 내용이 길면 창 안에서 스크롤한다.
 *
 * 열고 닫을 때 다른 드로어(SongDbDrawer·SongListDrawer)와 같은 300ms로 움직인다
 * — 모바일은 아래에서 올라오고, 태블릿 이상은 오른쪽에서 밀려 나온다. 닫힐 땐
 * 움직임이 끝날 때까지 내용을 남겨 둔다.
 */
const PANEL_TRANSITION_MS = 300;

export function SidePanel({
  open,
  title,
  subtitle,
  onClose,
  children,
  size = "default",
}: {
  open: boolean;
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /**
   * 태블릿 이상의 폭 — default 544·640px(목록), wide는 화면이 넓어질수록 한 단계씩
   * 576·704·832px(통계 순위표처럼 칸이 많은 표).
   */
  size?: "default" | "wide";
}) {
  const { t } = useI18n();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogFocus({
    open,
    containerRef: dialogRef,
    initialFocusRef: closeRef,
    onClose,
  });

  // 닫힌 뒤에도 움직임이 끝날 때까지 그려 둔다.
  const present = usePresence(open, PANEL_TRANSITION_MS);

  if (!present) return null;

  return createPortal(
    <div
      className={cn(
        "tablet:items-stretch tablet:justify-end fixed inset-0 z-50 flex items-end bg-black/40",
        // 처음 그려질 땐 투명에서 시작(@starting-style), 닫히는 동안엔 투명으로.
        "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0",
        !open && "pointer-events-none opacity-0",
      )}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        // 창 안의 글자·여백을 눌러도 포커스가 창에 남게(body로 빠지면 창이 둘 열렸을 때
        // 키가 엉뚱한 창으로 간다 — use-dialog-focus).
        tabIndex={-1}
        className={cn(
          "focus:outline-none",
          "bg-background rounded-t-card flex max-h-[85dvh] w-full flex-col border-t border-white/15 shadow-[0_-8px_32px_rgba(0,0,0,0.5)]",
          "tablet:max-h-none tablet:border-t-0 tablet:border-l",
          size === "wide"
            ? "tablet:w-xl pc:w-176 wide:w-208"
            : "tablet:w-136 pc:w-160",
          // 모바일은 아래에서, 태블릿 이상은 오른쪽에서 밀려 나온다.
          "transition-transform duration-300 ease-out motion-reduce:transition-none",
          "tablet:starting:translate-x-full tablet:starting:translate-y-0 starting:translate-y-full",
          !open &&
            "tablet:translate-x-full tablet:translate-y-0 translate-y-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="tablet:text-lg text-base font-semibold text-white"
            >
              {title}
            </h2>
            {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className={cn(GHOST_ICON_BUTTON_CLASS, "size-9 shrink-0")}
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        {/* 아이폰 홈 표시줄에 겹치지 않게 아래 여백을 넉넉히(RULES.md). */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-8">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
