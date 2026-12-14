"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LOGO } from "@/lib/seo";
import {
  FOCUS_RING,
  GHOST_ICON_BUTTON_CLASS,
} from "@/components/button-styles";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import {
  findSitePage,
  getParentPage,
  sitePageLabel,
} from "@/components/site-pages";
import { LangSwitcher } from "@/components/LangSwitcher";
import { useI18n } from "@/i18n/I18nProvider";
import { useSitePath } from "@/i18n/useSitePath";
import { hasLocalizedPage, localizedHref } from "@/i18n/locales";

// 하위 페이지 전용 내비게이션·검색 버튼 — 메인(/)과 출처(/credits)에선
// SiteHeader가 null을 반환하므로 초기 홈 번들에 실리지 않게 분리한다.
// 서버 렌더는 그대로 둔다(ssr: false면 하위 페이지 HTML에 탭이 빠져, 첫 접속 때
// JS가 받아질 때까지 헤더가 비었다가 탭이 튀어나온다).
const InfoTabs = dynamic(() =>
  import("@/features/info/components/InfoTabs").then(
    (module) => module.InfoTabs,
  ),
);

const ZutopiaHeaderNav = dynamic(() =>
  import("@/features/zutopia/components/ZutopiaHeaderNav").then(
    (module) => module.ZutopiaHeaderNav,
  ),
);

const ZutopiaSearchButton = dynamic(() =>
  import("@/features/zutopia/search/components/ZutopiaSearchButton").then(
    (module) => module.ZutopiaSearchButton,
  ),
);

// 통합 검색 창 — 즛토피아 하위 페이지에서만 그리므로 가이드·공연 정보 등 다른 페이지
// 번들에 넣지 않게 따로 불러온다.
const ZutopiaSearchDialog = dynamic(
  () =>
    import("@/features/zutopia/search/components/ZutopiaSearchDialog").then(
      (module) => module.ZutopiaSearchDialog,
    ),
  { ssr: false },
);

/**
 * 하위 페이지(응원 가이드·슬램 가이드·공연 정보·즛토피아) 공용 헤더.
 * 메인(/)과 출처(/credits)에는 없다.
 *
 * - 태블릿 이상: 왼쪽 [로고 │ 페이지 이름] + 오른쪽에 그 페이지 전용
 *   내비게이션. 로고는 메인으로, 페이지 이름은 그 페이지 첫 화면으로 가는
 *   링크라 본문에 따로 "홈으로"·"뒤로가기" 버튼을 두지 않는다. 페이지 이름은
 *   최상위 이름만 쓴다 — 그 안의 위치(곡/앨범/공연, 탭)는 오른쪽 탭이 알려준다.
 * - 모바일: 전역 상단 바(MobileHeader)가 있어서 로고 줄은 그리지 않고,
 *   페이지 전용 내비게이션이 있을 때만 상단 바 바로 아래 한 줄로 보여준다.
 *
 * 페이지 전용 내비게이션(getPageNavKind):
 * - 가이드·슬램: 없음
 * - 공연 정보: 본문 탭(투어 일정·공연 지도·…)
 * - 즛토피아: 첫 화면엔 없음, 하위 페이지(곡·앨범·공연·참전·연혁·통계)면 구역 이동 + 통합
 *   검색 버튼(첫 화면은 본문에 검색창이 있어서 하위 페이지에만)
 */
export function SiteHeader() {
  const { t } = useI18n();
  // 언어 접두어(/ja 등)를 뗀 경로로 비교한다. 링크는 그 언어판이 있는 페이지만 그 언어로.
  const { lang, path: pathname } = useSitePath();
  const page = findSitePage(pathname);
  if (!page || page.headerless) return null;

  const navKind = getPageNavKind(pathname);
  const back = getParentPage(pathname, t.common);

  return (
    <>
      {/* relative z-30 — 흐림(backdrop-blur)이 머리를 따로 쌓는 층으로 만들어서, 그냥 두면
          머리에서 아래로 열리는 작은 창(언어 고르기)이 뒤에 그려지는 본문 카드(역시 흐림
          면)에 가려지고 눌러도 카드가 눌린다. 모바일 상단 바(MobileHeader)와 같은 z-30. */}
      <header
        className={cn(
          "relative z-30 hidden shrink-0 items-center justify-between gap-6 border-b border-white/10 bg-black/40 px-10 backdrop-blur-md",
          `tablet:flex ${SITE_HEADER_HEIGHT_CLASS}`,
        )}
      >
        <div className="flex shrink-0 items-center gap-4">
          <Link
            href={localizedHref("/", lang)}
            aria-label={t.common.home}
            className={cn("rounded-control shrink-0", FOCUS_RING)}
          >
            {/* 로고 글자가 남색이라 어두운 배경에 묻혀서 메인 Header처럼 흰
          테두리를 두른다. */}
            <Image
              src={LOGO.src}
              alt={LOGO.alt}
              width={LOGO.width}
              height={LOGO.height}
              preload
              className="h-10 w-auto [filter:drop-shadow(0.5px_0_0_#fff)_drop-shadow(-0.5px_0_0_#fff)_drop-shadow(0_0.5px_0_#fff)_drop-shadow(0_-0.5px_0_#fff)]"
            />
          </Link>
          {page && (
            <>
              <span aria-hidden className="h-5 w-px bg-white/20" />
              {/* 뒤로가기는 로고가 아니라 페이지 이름 앞에 둔다 — 로고는 어느
              하위 페이지든 같은 자리에 고정되고, 뒤로가기("이 페이지 안에서 한
              단계 위")는 페이지 이름과 한 덩어리로 읽힌다. 헤더의 다른 요소처럼
              면·테두리 없이 화살표만(공용 GHOST_ICON_BUTTON_CLASS). */}
              <div className={cn("flex items-center gap-1", back && "-ml-1")}>
                {back && (
                  <Link
                    href={localizedHref(back.href, lang)}
                    aria-label={back.label}
                    title={back.label}
                    className={cn(GHOST_ICON_BUTTON_CLASS, "group h-8 w-8")}
                  >
                    <ChevronLeftIcon className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
                  </Link>
                )}
                <Link
                  href={localizedHref(page.href, lang)}
                  aria-current={pathname === page.href ? "page" : undefined}
                  className={cn(
                    "rounded-control text-base font-semibold whitespace-nowrap text-white transition-colors hover:text-white/70",
                    FOCUS_RING,
                  )}
                >
                  {sitePageLabel(page, t.common)}
                </Link>
              </div>
            </>
          )}
        </div>
        <div className="flex h-full min-w-0 items-center gap-6">
          {navKind && (
            <>
              {/* 즛토피아는 탭 묶음 앞(곡 왼쪽)에 통합 검색 */}
              {navKind === "zutopia" && <ZutopiaSearchButton />}
              <div className="h-full min-w-0 overflow-x-auto">
                <PageNav kind={navKind} />
              </div>
            </>
          )}
          {/* 일본어·영어판이 있는 페이지에서만 보인다 — 탭 줄과 구분선으로 떼어 탭처럼 읽히지 않게 */}
          {hasLocalizedPage(pathname) && (
            <div className="flex shrink-0 items-center gap-3">
              {navKind && <span aria-hidden className="h-5 w-px bg-white/20" />}
              <LangSwitcher />
            </div>
          )}
        </div>
      </header>

      {navKind && (
        <div
          className={cn(
            "flex h-11 shrink-0 items-center gap-2 border-b border-white/10 bg-black/40 pr-4 backdrop-blur-md",
            navKind === "zutopia" ? "pl-1" : "pl-4",
            "tablet:hidden",
          )}
        >
          {/* 즛토피아는 줄 앞(곡 왼쪽)에 통합 검색 — 탭이 넘쳐 가로로 넘겨도 자리를 지킨다. */}
          {navKind === "zutopia" && <ZutopiaSearchButton compact />}
          <div className="h-full min-w-0 flex-1 scrollbar-none overflow-x-auto">
            <PageNav kind={navKind} className="w-max" />
          </div>
        </div>
      )}

      {navKind === "zutopia" && <ZutopiaSearchDialog />}
    </>
  );
}

/**
 * 태블릿 이상 헤더 높이. 가이드·슬램은 목록·가사 패널 높이를 화면 높이에서
 * 이 값을 빼서 정한다(SongPanel, GuideMainScrollArea, player-layout.ts의
 * calc(94vh-4rem)) — 바꾸면 거기도 같이 바꾼다.
 */
const SITE_HEADER_HEIGHT_CLASS = "tablet:h-16";

type PageNavKind = "info" | "zutopia";

function getPageNavKind(pathname: string): PageNavKind | null {
  if (pathname.startsWith("/info")) return "info";
  // 즛토피아 첫 화면(/zutopia)은 카드로 구역을 고르므로 헤더 내비게이션이 없다.
  if (pathname.startsWith("/zutopia/")) return "zutopia";
  return null;
}

function PageNav({
  kind,
  className,
}: {
  kind: PageNavKind;
  className?: string;
}) {
  return kind === "info" ? (
    <InfoTabs className={className} />
  ) : (
    <ZutopiaHeaderNav className={className} />
  );
}
