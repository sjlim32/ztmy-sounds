import type { Metadata } from "next";
import { StatsPage, statsMetadata } from "@/features/zutopia/stats/StatsPage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/stats">): Promise<Metadata> {
  return statsMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaStatsPage({
  params,
}: PageProps<"/[lang]/zutopia/stats">) {
  return <StatsPage lang={(await params).lang as PrefixedLang} />;
}
