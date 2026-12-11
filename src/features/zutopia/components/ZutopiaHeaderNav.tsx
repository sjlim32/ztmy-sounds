"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ACTIVE_HEADER_TAB_CLASS,
  HEADER_TAB_CLASS,
} from "@/components/button-styles";
import { ZUTOPIA_NAV_ITEMS } from "@/features/zutopia/nav";
import { useI18n } from "@/i18n/I18nProvider";
import { useSitePath } from "@/i18n/useSitePath";
import { localizedHref } from "@/i18n/locales";

/**
 * 헤더(SiteHeader)에 들어가는 즛토피아 구역 이동 — 곡 · 앨범 · 공연.
 * 즛토피아 첫 화면(/zutopia)에선 카드로 고르므로 헤더에 두지 않고, 구역
 * 안으로 들어갔을 때만 보인다(SiteHeader가 판단).
 */
export function ZutopiaHeaderNav({ className }: { className?: string }) {
  const { t } = useI18n();
  // 언어 접두어(/ja 등)를 뗀 경로로 비교, 링크는 그 언어판이 있는 곳만 그 언어로.
  const { lang, path: pathname } = useSitePath();

  return (
    <nav
      aria-label={t.common.zutopiaNav.label}
      className={cn("tablet:gap-6 flex h-full items-stretch gap-4", className)}
    >
      {ZUTOPIA_NAV_ITEMS.map((item) => {
        const isActive = item.paths.some((path) => pathname.startsWith(path));
        return (
          <Link
            key={item.href}
            href={localizedHref(item.href, lang)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              HEADER_TAB_CLASS,
              isActive && ACTIVE_HEADER_TAB_CLASS,
            )}
          >
            {t.common.zutopiaNav[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}
