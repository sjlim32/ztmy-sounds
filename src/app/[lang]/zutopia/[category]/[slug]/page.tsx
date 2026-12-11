import type { Metadata } from "next";
import {
  LiveDetailPage,
  liveDetailMetadata,
  liveDetailParams,
} from "@/features/zutopia/lives/LiveDetailPage";
import type { PrefixedLang } from "@/i18n/locales";

// 상위 [lang]이 ja·en을 주면 그 각각에 대해 한 번씩 불린다(카테고리 × 항목만 돌려줌).
export const generateStaticParams = liveDetailParams;
export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/[lang]/zutopia/[category]/[slug]">,
): Promise<Metadata> {
  const { lang, category, slug } = await props.params;
  return liveDetailMetadata(lang as PrefixedLang, category, slug);
}

export default async function LocalizedZutopiaEntryPage(
  props: PageProps<"/[lang]/zutopia/[category]/[slug]">,
) {
  const { lang, category, slug } = await props.params;
  return (
    <LiveDetailPage
      lang={lang as PrefixedLang}
      categorySlug={category}
      slug={slug}
    />
  );
}
