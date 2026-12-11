"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { NAV_BUTTON_CLASS } from "@/components/button-styles";
import { useI18n } from "@/i18n/I18nProvider";
import { localizedHref } from "@/i18n/locales";

interface HomeLinkProps {
  label?: string;
  // false면 아이콘만 보이고 label은 aria-label로만 쓰인다(모바일 헤더처럼
  // 좁은 아이콘 전용 자리에 쓸 때).
  showLabel?: boolean;
  className?: string;
  iconClassName?: string;
}

// BackLink와 함께 사이트 전역 뒤로가기/홈 버튼 모양을 이동 버튼 스타일
// (button-styles.ts NAV_BUTTON_CLASS)로 통일한다. 호출부는 className으로
// 위치·노출 조건만 얹는다.
const BASE_CLASS = NAV_BUTTON_CLASS;

export function HomeLink({
  label,
  showLabel = true,
  className,
  iconClassName,
}: HomeLinkProps) {
  // 메인은 언어판이 있어서 지금 언어의 메인으로. 이름 기본값은 사전 "메인으로".
  const { lang, t } = useI18n();
  label ??= t.common.home;
  return (
    <Link
      href={localizedHref("/", lang)}
      aria-label={label}
      className={cn(
        BASE_CLASS,
        showLabel ? "px-3.5 py-2 text-sm" : "h-9 w-9",
        className,
      )}
    >
      <HomeIcon className={cn("h-4 w-4", iconClassName)} />
      {showLabel && label}
    </Link>
  );
}
