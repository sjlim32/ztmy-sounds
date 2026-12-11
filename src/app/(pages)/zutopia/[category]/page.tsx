import type { Metadata } from "next";
import {
  LiveCategoryPage,
  categoryPageMetadata,
  categoryParams,
} from "@/features/zutopia/lives/LiveCategoryPage";

export const generateStaticParams = categoryParams;

export async function generateMetadata(
  props: PageProps<"/zutopia/[category]">,
): Promise<Metadata> {
  return categoryPageMetadata("ko", (await props.params).category);
}

export default async function ZutopiaCategoryPage(
  props: PageProps<"/zutopia/[category]">,
) {
  return (
    <LiveCategoryPage lang="ko" categorySlug={(await props.params).category} />
  );
}
