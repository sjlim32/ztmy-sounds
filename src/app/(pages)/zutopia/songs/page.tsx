import { SongsPage, songsMetadata } from "@/features/zutopia/song-db/SongsPage";

export const metadata = songsMetadata("ko");

export default function ZutopiaSongsPage() {
  return <SongsPage lang="ko" />;
}
