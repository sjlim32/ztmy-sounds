"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useShare } from "@/lib/use-share";
import {
  FOCUS_RING,
  GHOST_ICON_BUTTON_CLASS,
} from "@/components/button-styles";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { MenuIcon } from "@/components/icons/MenuIcon";
import { ShareIcon } from "@/components/icons/ShareIcon";
import { LangOptions } from "@/components/LangSwitcher";
import { Popover } from "@/components/Popover";
import { useI18n } from "@/i18n/I18nProvider";
import { useSitePath } from "@/i18n/useSitePath";
import { hasLocalizedPage, isHomePath, localizedHref } from "@/i18n/locales";

const ITEM_CLASS = cn(
  "rounded-control flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-white/85 transition-colors hover:bg-white/10 hover:text-white",
  FOCUS_RING,
);

/**
 * 모바일 상단 바 오른쪽의 메뉴 — 메인으로(메인에선 없음)·공유·언어 고르기(번역된 페이지에서만)를
 * 한 드롭다운에 모은다. 상단 바엔 이 버튼 하나만 둬서 가운데 페이지 이름 자리를 넓힌다.
 * 공유는 OS 공유창이 뜨면 메뉴를 닫고, 주소 복사로 대신하면 메뉴를 열어 둔 채 그 줄에 복사됐다고 보여준다.
 */
export function MobileMenu() {
  const { t } = useI18n();
  const { lang, path } = useSitePath();
  const { share, copied } = useShare();
  const [open, setOpen] = useState(false);
  const isHome = isHomePath(path);
  const localized = hasLocalizedPage(path);

  const handleShare = () => {
    if (typeof navigator.share === "function") setOpen(false);
    void share();
  };

  return (
    <div className="relative">
      <button
        type="button"
        data-popover-trigger
        aria-expanded={open}
        aria-label={t.common.menu}
        title={t.common.menu}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          GHOST_ICON_BUTTON_CLASS,
          "h-9 w-9",
          open && "bg-white/10",
        )}
      >
        <MenuIcon className="h-5 w-5" />
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        label={t.common.menu}
        className="w-max min-w-44 p-1"
      >
        <ul className="flex flex-col">
          {!isHome && (
            <li>
              <Link
                href={localizedHref("/", lang)}
                onClick={() => setOpen(false)}
                className={ITEM_CLASS}
              >
                <HomeIcon className="size-4 shrink-0" />
                {t.common.home}
              </Link>
            </li>
          )}
          <li>
            <button type="button" onClick={handleShare} className={ITEM_CLASS}>
              <ShareIcon className="size-4 shrink-0" />
              <span role={copied ? "status" : undefined}>
                {copied ? t.common.share.copied : t.common.share.button}
              </span>
            </button>
          </li>
        </ul>
        {localized && (
          <>
            <div aria-hidden className="my-1 h-px bg-white/10" />
            <p className="px-3 pt-1 pb-0.5 text-sm text-white/50">
              {t.common.lang.label}
            </p>
            <LangOptions lang={lang} path={path} />
          </>
        )}
      </Popover>
    </div>
  );
}
