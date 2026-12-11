import type { CSSProperties } from "react";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SerwistProvider } from "@serwist/turbopack/react";
import { BodyScrollGuard } from "@/components/BodyScrollGuard";
import { CustomCursor } from "@/components/CustomCursor";
import { DeferredFonts } from "@/components/DeferredFonts";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { GuideDimOverlay } from "@/components/GuideDimOverlay";
import { InstallPromptBanner } from "@/components/InstallPromptBanner";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { SiteHeader } from "@/components/SiteHeader";
import { Footer } from "@/components/Footer";
import { buildSiteJsonLdGraph, serializeJsonLd } from "@/lib/structured-data";
import { I18nProvider } from "@/i18n/I18nProvider";
import { buildLangRedirectScript } from "@/i18n/lang-redirect-script";
import { LangRedirect } from "@/i18n/LangRedirect";
import type { Lang } from "@/i18n/locales";
import "./globals.css";

// 로컬 폰트는 원본이 아니라 scripts/subset-fonts.mjs가 만든 서브셋을 씁니다 —
// 원본을 그대로 preload하면 첫 로딩 전송량 대부분을 폰트가 차지합니다.
// LINE Seed KR은 두 조각입니다: 사이트 글자만 든 기본 조각(굵기당 약 90KB)은 여기서
// 미리 받고, 나머지 KS X 1001 음절·기호 조각은 subset-fonts.mjs가 만든 CSS
// (정확한 unicode-range)를 DeferredFonts가 첫 화면 뒤에 불러와 그 글자가 나올 때만 받습니다.
// 이 폰트는 세로 높이 값이 표마다 달라서(hhea 1050/274, typo 750/250 + 줄
// 간격 324, typo 우선 표시 켜짐) Mac은 hhea를, Windows는 typo를 써서 같은
// 줄 안에서 Windows 글자만 약 0.14em 위로 떴다(배지·버튼 글자가 위로 치우침).
// Mac 값으로 고정해 두 OS가 같게 그린다(나머지 조각 CSS에도 같은 값).
const lineSeedKR = localFont({
  src: [
    {
      path: "../fonts/subset/LINESeedKR-Rg-core.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/subset/LINESeedKR-Rg-core.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/subset/LINESeedKR-Bd-core.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/subset/LINESeedKR-Bd-core.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/subset/LINESeedKR-Bd-core.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "105%" },
    { prop: "descent-override", value: "27.4%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

// 글꼴 목록: 기본 조각 → 나머지 조각 → 기본 조각의 대체 글꼴(local(Arial), 글꼴을
// 받는 동안 줄 높이를 맞춰 화면 흔들림을 줄임). 대체 글꼴이 나머지 조각보다 앞이면
// 나머지 조각의 그리스·키릴 문자·기호(™ ↑ ≤ 등)를 Arial이 가로챈다. globals.css의
// --font-sans가 이 변수를 쓴다.
const [lineSeedKRFamily, ...lineSeedKRFallbacks] =
  lineSeedKR.style.fontFamily.split(",");
const lineSeedKRStack = [
  lineSeedKRFamily,
  '"LINE Seed KR Rest"',
  ...lineSeedKRFallbacks,
].join(",");

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const mkpop = localFont({
  src: "../fonts/subset/851MkPOP_101.woff2",
  variable: "--font-mkpop-101",
  display: "swap",
});

// 이 사이트는 어두운 화면 하나뿐이다. color-scheme을 dark로 알려두면 브라우저가
// 스타일을 적용하기 전의 빈 문서도 어둡게 칠한다 — 안 그러면 홈 화면 앱·인앱
// 브라우저를 켤 때 기본 흰 바탕이 잠깐 비쳐 화면이 번쩍인다.
export const SITE_VIEWPORT: Viewport = {
  colorScheme: "dark",
};

/**
 * 사이트 공통 셸(html·body·글꼴·머리·바닥글) — 한국어 루트 레이아웃((pages)/layout.tsx)과
 * 일본어·영어 루트 레이아웃([lang]/layout.tsx)이 같이 쓴다. 언어는 <html lang>과
 * 사전(I18nProvider)으로 내려간다. 한국어 페이지는 body 맨 앞 스크립트가 일본어·영어판이
 * 있는 페이지에서 기억한 언어·브라우저 언어로 한 번 옮긴다(그리기 전에 — 번쩍임 없게).
 */
export function SiteShell({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  return (
    <html
      lang={lang}
      // iOS용 Chrome 등 일부 브라우저·확장 프로그램이 React보다 먼저 <html>에
      // 자기 속성(예: __gcrremoteframetoken)을 붙여서 하이드레이션 경고가 난다.
      // 우리 코드가 만든 불일치가 아니라서 이 요소의 속성 경고만 끈다(자식
      // 요소에는 적용되지 않는다).
      suppressHydrationWarning
      style={{ "--font-line-seed-kr-stack": lineSeedKRStack } as CSSProperties}
      className={`${plexMono.variable} ${mkpop.variable} bg-background h-full antialiased`}
    >
      <body className="flex h-dvh flex-col overflow-hidden">
        {lang === "ko" && (
          <script
            dangerouslySetInnerHTML={{ __html: buildLangRedirectScript() }}
          />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(buildSiteJsonLdGraph()),
          }}
        />
        <GoogleAnalytics />
        <DeferredFonts />
        <BodyScrollGuard />
        <CustomCursor />
        <GuideDimOverlay />
        <I18nProvider lang={lang}>
          {/* 페이지 안 이동으로 번역된 페이지에 들어온 경우(위 스크립트가 다시 돌지 않음) */}
          {lang === "ko" && <LangRedirect />}
          <SerwistProvider swUrl="/serwist/sw.js">
            <div
              id="app-root"
              className="relative z-10 flex min-h-0 flex-1 flex-col"
            >
              <MobileHeader />
              <InstallPromptBanner />
              <SiteHeader />
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {children}
              </div>
              <Footer />
            </div>
          </SerwistProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
