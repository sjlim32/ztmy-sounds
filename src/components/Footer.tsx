"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { cn } from "@/lib/utils";
import { ARTIST } from "@/data/artist";
import { getFeedbackUrl, TALLY_FORM_ID } from "@/lib/feedback";
import { NAV_BUTTON_CLASS } from "@/components/button-styles";
import { InstallButton } from "@/components/InstallButton";
import { ShareButton } from "@/components/ShareButton";
import { LangSwitcher } from "@/components/LangSwitcher";
import { OfficialLinks } from "@/components/OfficialLinks";
import { useI18n } from "@/i18n/I18nProvider";
import { isHomePath, localizedHref, stripLangPrefix } from "@/i18n/locales";

// 푸터용 컴팩트 버튼(이동 버튼 스타일을 작게). 푸터는 컴팩트해야 해서 "버튼
// 글자는 text-sm부터" 규칙의 예외로 text-xs를 쓴다(docs/CONVENTIONS.md).
const FOOTER_BUTTON_CLASS = cn(NAV_BUTTON_CLASS, "h-7 px-2.5 text-xs");
const FOOTER_ICON_BUTTON_CLASS = "h-7 w-7";

/**
 * 사이트 푸터. 배경 띠 없이 글자 그림자만 줘서 홈 배경 그림 위에 다른
 * 요소들처럼 떠 있게 한다.
 * - 태블릿 이상(한 줄): 왼쪽에 저작권 문구 전문 + 공식 링크 아이콘, 오른쪽에
 *   사이트 기능 버튼 묶음 [설치][공유] | [건의][출처].
 * - 모바일(두 줄): 공식 링크 아이콘 줄, 그 아래 줄인 저작권 문구 + 출처 글자
 *   링크 + 건의 버튼. 공유는 상단 바(MobileHeader)에, 설치는 상단 배너
 *   (InstallPromptBanner)에 있다.
 *
 * 어디에 뜨나: 루트 레이아웃의 인스턴스는 메인 화면(/)에서만 그린다.
 * 스크롤 페이지는 PageScrollBody가 자기 스크롤 끝에 inline으로 붙이는데, 출처
 * 페이지(/credits)에서만 그리고 모바일에서만 보인다(PC는 콘텐츠를 넓게 쓰도록).
 * /info·/zutopia 같은 상세 화면엔 없다.
 * 가이드·슬램 화면엔 없다 — 목록·가사가 화면 높이를 다 쓴다.
 */
/** 스크롤 페이지 중 끝에 푸터를 붙이는 곳(모바일). 메인(/)은 루트 레이아웃이 따로 그린다. */
const INLINE_FOOTER_PATHS = new Set(["/credits"]);

export function Footer({ inline = false }: { inline?: boolean } = {}) {
  const { lang, t } = useI18n();
  const text = t.common.footer;
  // 언어 접두어(/ja 등)를 뗀 경로로 — 일본어·영어 메인에도 그린다.
  const pathname = stripLangPrefix(usePathname());
  const isHome = isHomePath(pathname);
  if (!inline && !isHome) return null;
  // 스크롤 페이지 끝의 푸터(모바일 전용)는 출처 페이지에서만 — 즛토피아·정보 같은
  // 상세 화면은 콘텐츠에 집중하도록 뺀다(공식 링크·건의는 메인과 출처에 있다).
  if (inline && !INLINE_FOOTER_PATHS.has(pathname)) return null;

  return (
    <footer
      className={cn(
        "shrink-0",
        !isHome && "tablet:hidden",
        // 화면이 700px 이하로 낮으면 홈 PC 화면의 공연 카드·곡 카드와 겹쳐서
        // 숨긴다(모바일은 푸터가 흐름 안에 있어 겹치지 않는다).
        "tablet:xlow:hidden",
      )}
    >
      <OfficialLinks
        className={cn("flex justify-center px-4 pt-2", "tablet:hidden")}
      />
      <div
        className={cn(
          "flex items-center justify-between gap-3 px-4 py-2",
          "tablet:px-10 tablet:py-3",
        )}
      >
        <div className="flex min-w-0 items-center gap-4">
          <p
            className={cn(
              "drop-shadow-legible-sm min-w-0 truncate text-xs text-white/60",
              // 태블릿 폭에선 전문이 한 줄에 안 들어가서 줄바꿈을 허용한다.
              "tablet:whitespace-normal tablet:break-keep",
            )}
          >
            {/* 모바일은 화면을 적게 차지하도록 줄인 문구 */}
            <span className="tablet:hidden">
              {text.unofficial} · © {ARTIST.name.en} ·{" "}
              <Link
                href={localizedHref("/credits", lang)}
                className="underline underline-offset-2 transition-colors hover:text-white"
              >
                {text.credits}
              </Link>
            </span>
            <span className={cn("hidden", "tablet:inline")}>
              {text.copyright}
            </span>
          </p>
          <OfficialLinks
            className={cn("hidden", "tablet:block tablet:shrink-0")}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            className={cn(
              "hidden",
              "tablet:flex tablet:items-center tablet:gap-1.5",
            )}
          >
            <InstallButton className={FOOTER_ICON_BUTTON_CLASS} />
            <ShareButton className={FOOTER_ICON_BUTTON_CLASS} />
            {/* PC 메인엔 위쪽 메뉴가 없어 언어 고르기를 여기 둔다(번역된 페이지에서만 보임) */}
            {isHome && <LangSwitcher variant="footer" />}
            <span aria-hidden className="mx-1 h-4 w-px bg-white/20" />
          </div>

          {/* 건의: 모바일은 폼 페이지로, 태블릿 이상은 팝업으로 연다. */}
          <a
            href={getFeedbackUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(FOOTER_BUTTON_CLASS, "tablet:hidden")}
          >
            {text.feedback}
          </a>
          <button
            type="button"
            data-tally-open={TALLY_FORM_ID}
            data-tally-emoji-text="👋"
            data-tally-emoji-animation="wave"
            className={cn(FOOTER_BUTTON_CLASS, "hidden", "tablet:inline-flex")}
          >
            {text.feedback}
          </button>
          <Link
            href={localizedHref("/credits", lang)}
            className={cn(FOOTER_BUTTON_CLASS, "hidden", "tablet:inline-flex")}
          >
            {text.credits}
          </Link>
        </div>
      </div>

      <Script src="https://tally.so/widgets/embed.js" strategy="lazyOnload" />
    </footer>
  );
}
