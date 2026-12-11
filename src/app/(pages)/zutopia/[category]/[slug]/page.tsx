import type { Metadata } from "next";
import {
  LiveDetailPage,
  liveDetailMetadata,
  liveDetailParams,
} from "@/features/zutopia/lives/LiveDetailPage";

export const generateStaticParams = liveDetailParams;

export async function generateMetadata(
  props: PageProps<"/zutopia/[category]/[slug]">,
): Promise<Metadata> {
  const { category, slug } = await props.params;
  return liveDetailMetadata("ko", category, slug);
}

export default async function ZutopiaEntryPage(
  props: PageProps<"/zutopia/[category]/[slug]">,
) {
  const { category, slug } = await props.params;
  return <LiveDetailPage lang="ko" categorySlug={category} slug={slug} />;
}
