import type { Metadata } from "next";
import {
  ZutopiaHubPage,
  zutopiaHubMetadata,
} from "@/features/zutopia/ZutopiaHubPage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia">): Promise<Metadata> {
  return zutopiaHubMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaHub({
  params,
}: PageProps<"/[lang]/zutopia">) {
  return <ZutopiaHubPage lang={(await params).lang as PrefixedLang} />;
}
