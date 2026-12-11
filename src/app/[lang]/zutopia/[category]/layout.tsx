import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getZutopiaCategory } from "@/features/zutopia/registry";
import { categoryLayoutMetadata } from "@/features/zutopia/lives/LiveCategoryPage";
import type { PrefixedLang } from "@/i18n/locales";

/** 일본어·영어 카테고리 레이아웃 — 한국어 (pages)/zutopia/[category]/layout.tsx와 같다. */
export async function generateMetadata(
  props: LayoutProps<"/[lang]/zutopia/[category]">,
): Promise<Metadata> {
  const { lang, category } = await props.params;
  return categoryLayoutMetadata(lang as PrefixedLang, category);
}

export default async function LocalizedZutopiaCategoryLayout(
  props: LayoutProps<"/[lang]/zutopia/[category]">,
) {
  const { category } = await props.params;
  if (!getZutopiaCategory(category)) notFound();
  return props.children;
}
