import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  BASE_OPEN_GRAPH,
  DEFAULT_OG_IMAGE,
  SITE_URL,
  openGraphLocale,
} from "@/lib/seo";
import { getDictionary } from "@/i18n/dictionaries";
import { PREFIXED_LANGS, type PrefixedLang } from "@/i18n/locales";
import { SITE_VIEWPORT, SiteShell } from "../site-shell";

/**
 * 일본어·영어(/ja·/en) 루트 레이아웃 — 셸은 한국어와 같이 쓰고(site-shell.tsx) 언어만
 * 넘긴다. 번역된 페이지(LOCALIZED_PATHS)만 이 아래에 있다. 정적 내보내기라 값은 ja·en만
 * 미리 만든다.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = SITE_VIEWPORT;

function langOf(value: string): PrefixedLang {
  if (!PREFIXED_LANGS.includes(value as PrefixedLang)) notFound();
  return value as PrefixedLang;
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = langOf((await params).lang);
  const { common } = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: common.siteName, template: `%s | ${common.siteName}` },
    description: common.siteDescription,
    openGraph: {
      title: common.siteName,
      description: common.siteDescription,
      siteName: common.siteName,
      ...BASE_OPEN_GRAPH,
      locale: openGraphLocale(lang),
      images: [{ ...DEFAULT_OG_IMAGE, alt: common.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: common.siteName,
      description: common.siteDescription,
      images: [DEFAULT_OG_IMAGE.url],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LangRootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const lang = langOf((await params).lang);
  return <SiteShell lang={lang}>{children}</SiteShell>;
}
