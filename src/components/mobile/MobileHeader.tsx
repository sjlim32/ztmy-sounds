"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { FOCUS_RING } from "@/components/button-styles";
import { BackLink } from "@/components/BackLink";
import { MobileMenu } from "@/components/mobile/MobileMenu";
import { LOGO } from "@/lib/seo";
import {
  findSitePage,
  getParentPage,
  sitePageLabel,
} from "@/components/site-pages";
import { useI18n } from "@/i18n/I18nProvider";
import { isHomePath, localizedHref, stripLangPrefix } from "@/i18n/locales";
import { HEADER_TITLE_TRANSITION } from "@/components/mobile/header-title-transition";

/**
 * 모바일 전용 전역 상단 헤더. 가운데는 메인(/)에선 로고, 하위 페이지에선
 * 페이지 이름(site-pages.ts — PC 헤더와 같은 이름, 즛토피아는 ZUTOPIA). 둘 다 누르면 메인으로.
 * 가이드·슬램 곡 상세에서만 비워 두고, 그 자리에 가이드 화면이 곡 제목
 * (MobileSongTitle)을 겹쳐 그린다(곡 데이터는 가사까지 들어 있어 이 전역
 * 헤더에서 불러오지 않는다). 우측엔 메뉴 버튼 하나(MobileMenu — 메인으로·공유·언어
 * 고르기), 메인이 아닌 페이지엔 좌측 뒤로가기(한 단계 위 페이지로 — getParentPage,
 * 위가 메인인 최상위 페이지엔 없음 — 메뉴의 메인으로와 같은 곳이라)를 둡니다.
 */
export function MobileHeader() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  // 이름·뒤로가기는 언어 접두어(/ja 등)를 뗀 경로로 고른다.
  const sitePath = stripLangPrefix(pathname);
  const isHome = isHomePath(pathname);
  const isSongDetail = /^\/(guide|slam)\/[^/]+/.test(sitePath);
  const sitePage = isHome ? undefined : findSitePage(sitePath);
  const pageLabel = sitePage ? sitePageLabel(sitePage, t.common) : null;
  // 브라우저 기록이 아니라 한 단계 위 페이지로(PC 헤더와 같은 규칙).
  const parent = getParentPage(sitePath, t.common);
  const back = parent && {
    ...parent,
    href: localizedHref(parent.href, lang),
  };

  const homeHref = localizedHref("/", lang);
  const router = useRouter();

  // 바로 전에 보던 페이지 — 그게 한 단계 위 페이지면 새로 이동(push)하지 않고 기록을
  // 한 칸 되돌린다. 안 그러면 목록 → 상세 → (뒤로) 목록이 기록에 세 칸으로 쌓여,
  // 이어서 기기의 뒤로 동작을 하면 방금 나온 상세로 다시 들어간다. 기기의 뒤로·앞으로
  // (popstate)로 온 페이지는 바로 앞 기록이 무엇인지 알 수 없어 따지지 않는다 —
  // 그때 기록을 되돌리면 사이트 밖으로 나갈 수 있다. 누르는 순간에만 쓰는 값이라
  // 렌더에 쓰지 않고 ref에 둔다.
  const visitRef = useRef({
    current: pathname,
    previous: null as string | null,
    popped: false,
  });
  useEffect(() => {
    const onPopState = () => {
      visitRef.current.popped = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    const visit = visitRef.current;
    if (visit.current === pathname) return;
    visit.previous = visit.popped ? null : visit.current;
    visit.current = pathname;
    visit.popped = false;
  }, [pathname]);
  const handleBack = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (back && visitRef.current.previous === back.href) {
      event.preventDefault();
      router.back();
    }
  };

  return (
    // 루트 레이아웃에서 body/상위 컨테이너가 전부 스크롤되지 않는 구조라
    // (docs/RULES.md 참고) 이 헤더는 sticky여도 실제로 붙을 스크롤 컨테이너가
    // 없어 항상 relative처럼 보였습니다. 그런데도 sticky를 쓰면 모바일
    // 크롬에서 탭을 오래 비활성화했다 돌아올 때 sticky 포지션 컴포지팅 레이어가
    // 깨져 헤더가 사라지고 레이아웃이 위로 붙는 버그가 있어(예전엔 transform으로
    // GPU 레이어 강제 승격시켜 우회했으나 오래 비활성화하면 재발), 애초에 필요
    // 없는 sticky를 뺐습니다.
    //
    // 지금은 fixed입니다 — iOS 26 인앱 브라우저는 화면 위쪽 가장자리의 페이지
    // 내용에 자체 흐림 효과를 덧씌우는데(헤더 글자가 뿌옇게 가려짐), 맨 위에
    // 화면 고정(fixed) 요소가 있으면 그걸 막대로 보고 흐리지 않는 것으로
    // 알려져 있어서입니다. 일반 흐름에서 빠지므로 같은 높이의 빈 칸을 함께 둡니다.
    <>
      <div aria-hidden className="tablet:hidden h-12 shrink-0" />
      <header className="tablet:hidden fixed inset-x-0 top-0 z-30 flex h-12 items-center justify-center border-b border-white/10 bg-black/60 px-4 backdrop-blur-md">
        {/* 상단 바 안 버튼은 테두리 없이 면만 — 바 자체가 경계 역할을 한다. */}
        {back && (
          <BackLink
            href={back.href}
            onClick={handleBack}
            label={back.label}
            showLabel={false}
            className="absolute top-1/2 left-2 -translate-y-1/2 border-0"
            iconClassName="h-5 w-5"
          />
        )}

        {/* 페이지 제목(h1)은 각 페이지 본문이 갖고 있어서 여기 로고·이름은 장식용 — 누르면
            메인으로(PC 헤더 로고와 같은 동작). 읽는 이름은 aria-label "메인으로". */}
        {pageLabel ? (
          // 곡 상세에선 지우지 않고 투명하게만 둬서, 그 자리에 뜨는 곡 제목
          // (MobileSongTitle)과 서로 엇갈려 사라지고 나타난다. key로 이름이
          // 바뀔 때마다 새로 그려 살짝 올라오며 나타나게(@starting-style).
          // 곡 제목은 눌림을 통과시키므로(pointer-events-none) 곡 제목을 눌러도 메인으로 간다.
          <div
            key={pageLabel}
            className={cn(
              "max-w-full min-w-0 px-14",
              HEADER_TITLE_TRANSITION,
              isSongDetail && "opacity-0",
            )}
          >
            <Link
              href={homeHref}
              aria-label={t.common.home}
              className={cn(
                "rounded-control block truncate text-lg font-bold tracking-tight",
                FOCUS_RING,
              )}
            >
              {pageLabel}
            </Link>
          </div>
        ) : (
          <Link
            href={homeHref}
            aria-label={t.common.home}
            className={cn("rounded-control", FOCUS_RING)}
          >
            <Image
              src={LOGO.src}
              alt=""
              width={LOGO.width}
              height={LOGO.height}
              preload
              className="h-10 w-auto [filter:drop-shadow(1px_0_0_#fff)_drop-shadow(-1px_0_0_#fff)_drop-shadow(0_1px_0_#fff)_drop-shadow(0_-1px_0_#fff)]"
            />
          </Link>
        )}

        <div className="absolute top-1/2 right-2 -translate-y-1/2">
          <MobileMenu />
        </div>
      </header>
    </>
  );
}
