import type { Metadata } from "next";
import { ZutopiaScrollArea } from "@/features/zutopia/components/ZutopiaScrollArea";
import { getDictionary } from "@/i18n/dictionaries";
import type { PrefixedLang } from "@/i18n/locales";

/** 일본어·영어 /zutopia — 한국어 (pages)/zutopia/layout.tsx와 같은 스크롤 구조. */
export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]/zutopia">): Promise<Metadata> {
  const { common } = getDictionary((await params).lang as PrefixedLang);
  return {
    title: {
      default: common.zutopiaTitle,
      template: `%s | ${common.siteName}`,
    },
    description: common.zutopiaDescription,
  };
}

export default function ZutopiaLayout({
  children,
}: LayoutProps<"/[lang]/zutopia">) {
  return <ZutopiaScrollArea>{children}</ZutopiaScrollArea>;
}
