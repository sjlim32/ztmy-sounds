"use client";

import { cn } from "@/lib/utils";
import { GHOST_BUTTON_CLASS } from "@/components/button-styles";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { useI18n } from "@/i18n/I18nProvider";
import { openSearchDialog } from "./search-dialog-store";

/** 헤더의 검색 버튼 — 태블릿 이상은 "검색 /", 모바일은 돋보기만. */
export function ZutopiaSearchButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={openSearchDialog}
      aria-label={compact ? t.common.search.label : undefined}
      aria-haspopup="dialog"
      className={cn(
        GHOST_BUTTON_CLASS,
        compact
          ? "size-9 justify-center px-0"
          : "border border-white/15 bg-black/40 pr-1.5 hover:border-white/30",
      )}
    >
      <SearchIcon className="size-5" />
      {!compact && (
        <>
          {t.common.search.button}
          <kbd
            aria-hidden
            className="rounded-tag ml-1 flex h-6 min-w-6 items-center justify-center border border-white/20 px-1.5 font-mono text-sm text-white/55"
          >
            /
          </kbd>
        </>
      )}
    </button>
  );
}
