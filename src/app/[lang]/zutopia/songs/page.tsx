import type { Metadata } from "next";
import { SongsPage, songsMetadata } from "@/features/zutopia/song-db/SongsPage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/songs">): Promise<Metadata> {
  return songsMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaSongsPage({
  params,
}: PageProps<"/[lang]/zutopia/songs">) {
  return <SongsPage lang={(await params).lang as PrefixedLang} />;
}
