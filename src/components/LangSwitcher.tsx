"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FOCUS_RING,
  GHOST_BUTTON_CLASS,
  NAV_BUTTON_CLASS,
} from "@/components/button-styles";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
import { GlobeIcon } from "@/components/icons/GlobeIcon";
import { Popover } from "@/components/Popover";
import { useI18n } from "@/i18n/I18nProvider";
import { useSitePath } from "@/i18n/useSitePath";
import {
  hasLocalizedPage,
  LANG_LABEL,
  LANG_STORAGE_KEY,
  LANGS,
  langSwitchHref,
  type Lang,
} from "@/i18n/locales";

/**
 * 고른 언어를 기억해 두고(한국어 페이지의 자동 이동이 따름) 같은 페이지의 그 언어 주소로
 * 간다. 언어마다 루트 레이아웃이 달라 전체 새로고침. 해시(#manage 등)는 넘긴다.
 */
function chooseLang(path: string, next: Lang) {
  return (event: React.MouseEvent) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // 저장이 막혀도 이동은 한다(다음 방문엔 브라우저 언어로 정해진다).
    }
    event.preventDefault();
    window.location.href = langSwitchHref(path, next) + window.location.hash;
  };
}

/** 버튼 모양 — 위쪽 메뉴·상단 바는 면 없는 버튼, 메인 푸터는 옆 버튼들과 같은 면·테두리 */
const TRIGGER_CLASS = {
  ghost: GHOST_BUTTON_CLASS,
  footer: cn(NAV_BUTTON_CLASS, "h-7 px-2 text-sm"),
} as const;

/**
 * 언어 고르기 — 지금 페이지에 일본어·영어판이 있을 때만(LOCALIZED_PATHS). 버튼은 지구본 +
 * 언어 코드(KO·JA·EN)로 짧게 — 페이지 탭과 헷갈리지 않고 자리를 덜 차지한다. 고르면
 * 기억해 두고(한국어 페이지의 자동 이동이 따름) 같은 페이지의 그 언어 주소로 간다.
 * 언어마다 루트 레이아웃이 달라 링크는 전체 새로고침(<a>). 해시(#manage 등)는 넘긴다.
 */
export function LangSwitcher({
  variant = "ghost",
  className,
}: {
  variant?: keyof typeof TRIGGER_CLASS;
  className?: string;
}) {
  const { t } = useI18n();
  const { lang, path } = useSitePath();
  const [open, setOpen] = useState(false);
  if (!hasLocalizedPage(path)) return null;

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        data-popover-trigger
        aria-expanded={open}
        aria-label={`${t.common.lang.label}: ${LANG_LABEL[lang]}`}
        title={t.common.lang.label}
        onClick={() => setOpen((value) => !value)}
        className={cn(TRIGGER_CLASS[variant], "gap-1", open && "bg-white/10")}
      >
        <GlobeIcon className="size-4" />
        {lang.toUpperCase()}
        <ChevronDownIcon
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
        />
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        label={t.common.lang.label}
        className={cn(
          "w-max min-w-36 p-1",
          // 화면 맨 아래 푸터에선 위로 펼친다
          variant === "footer" && "top-auto bottom-full mt-0 mb-2",
        )}
      >
        <LangOptions lang={lang} path={path} />
      </Popover>
    </div>
  );
}

/** 세 언어 목록(지금 언어는 굵게, aria-current) — 위 드롭다운과 모바일 메뉴(MobileMenu)가 같이 쓴다. */
export function LangOptions({ lang, path }: { lang: Lang; path: string }) {
  return (
    <ul className="flex flex-col">
      {LANGS.map((option) => (
        <li key={option}>
          <a
            href={langSwitchHref(path, option)}
            lang={option}
            aria-current={option === lang ? "true" : undefined}
            onClick={chooseLang(path, option)}
            className={cn(
              "rounded-control block px-3 py-2 text-sm transition-colors hover:bg-white/10",
              option === lang
                ? "font-semibold text-white"
                : "text-white/75 hover:text-white",
              FOCUS_RING,
            )}
          >
            {LANG_LABEL[option]}
          </a>
        </li>
      ))}
    </ul>
  );
}
