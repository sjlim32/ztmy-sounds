import type { Metadata } from "next";
import {
  LiveCategoryPage,
  categoryPageMetadata,
  categoryParams,
} from "@/features/zutopia/lives/LiveCategoryPage";
import type { PrefixedLang } from "@/i18n/locales";

export const generateStaticParams = categoryParams;
export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/[lang]/zutopia/[category]">,
): Promise<Metadata> {
  const { lang, category } = await props.params;
  return categoryPageMetadata(lang as PrefixedLang, category);
}

export default async function LocalizedZutopiaCategoryPage(
  props: PageProps<"/[lang]/zutopia/[category]">,
) {
  const { lang, category } = await props.params;
  return (
    <LiveCategoryPage lang={lang as PrefixedLang} categorySlug={category} />
  );
}
