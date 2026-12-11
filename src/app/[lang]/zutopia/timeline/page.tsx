import type { Metadata } from "next";
import {
  TimelinePage,
  timelineMetadata,
} from "@/features/zutopia/timeline/TimelinePage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/timeline">): Promise<Metadata> {
  return timelineMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaTimelinePage({
  params,
}: PageProps<"/[lang]/zutopia/timeline">) {
  return <TimelinePage lang={(await params).lang as PrefixedLang} />;
}
