"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FOCUS_RING, GHOST_BUTTON_CLASS } from "@/components/button-styles";
import { ChevronDownIcon } from "@/components/icons/ChevronDownIcon";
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

/**
 * 언어 고르기 — 지금 페이지에 일본어·영어판이 있을 때만(LOCALIZED_PATHS). 고르면
 * 기억해 두고(한국어 페이지의 자동 이동이 따름) 같은 페이지의 그 언어 주소로 간다.
 * 언어마다 루트 레이아웃이 달라 링크는 전체 새로고침(<a>). 해시(#manage 등)는 넘긴다.
 */
export function LangSwitcher({
  compact = false,
  className,
}: {
  /** 모바일 상단 바처럼 좁은 곳 — 버튼에 언어 코드(KO·JA·EN)만 */
  compact?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const { lang, path } = useSitePath();
  const [open, setOpen] = useState(false);
  if (!hasLocalizedPage(path)) return null;

  const choose = (next: Lang) => chooseLang(path, next);

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        data-popover-trigger
        aria-expanded={open}
        aria-label={`${t.common.lang.label}: ${LANG_LABEL[lang]}`}
        onClick={() => setOpen((value) => !value)}
        className={cn(GHOST_BUTTON_CLASS, "gap-1", open && "bg-white/10")}
      >
        {compact ? lang.toUpperCase() : LANG_LABEL[lang]}
        <ChevronDownIcon
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
        />
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        label={t.common.lang.label}
        className="w-max min-w-36 p-1"
      >
        <ul className="flex flex-col">
          {LANGS.map((option) => (
            <li key={option}>
              <a
                href={langSwitchHref(path, option)}
                lang={option}
                aria-current={option === lang ? "true" : undefined}
                onClick={choose(option)}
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
      </Popover>
    </div>
  );
}

/**
 * 세 언어를 나란히 보여주는 버튼 줄 — 위쪽 메뉴가 없는 메인(PC)처럼 드롭다운 대신 한눈에
 * 고르게 할 곳. 지금 언어는 채운 칸(aria-current). 언어판이 없는 페이지에선 그리지 않는다.
 */
export function LangButtons({ className }: { className?: string }) {
  const { t } = useI18n();
  const { lang, path } = useSitePath();
  if (!hasLocalizedPage(path)) return null;

  return (
    <nav
      aria-label={t.common.lang.label}
      className={cn(
        "rounded-control w-fit border border-white/15 bg-black/45 p-0.5 backdrop-blur-sm",
        className,
      )}
    >
      <ul className="flex">
        {LANGS.map((option) => (
          <li key={option}>
            <a
              href={langSwitchHref(path, option)}
              lang={option}
              aria-current={option === lang ? "true" : undefined}
              onClick={chooseLang(path, option)}
              className={cn(
                "rounded-control block px-3 py-1.5 text-sm transition-colors",
                option === lang
                  ? "bg-white/15 font-semibold text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white",
                FOCUS_RING,
              )}
            >
              {LANG_LABEL[option]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
