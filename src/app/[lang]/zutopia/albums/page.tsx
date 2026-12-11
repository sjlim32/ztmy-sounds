import type { Metadata } from "next";
import {
  AlbumsPage,
  albumsMetadata,
} from "@/features/zutopia/song-db/AlbumsPage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/albums">): Promise<Metadata> {
  return albumsMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaAlbumsPage({
  params,
}: PageProps<"/[lang]/zutopia/albums">) {
  return <AlbumsPage lang={(await params).lang as PrefixedLang} />;
}
