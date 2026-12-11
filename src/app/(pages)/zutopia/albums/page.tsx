import {
  AlbumsPage,
  albumsMetadata,
} from "@/features/zutopia/song-db/AlbumsPage";

export const metadata = albumsMetadata("ko");

export default function ZutopiaAlbumsPage() {
  return <AlbumsPage lang="ko" />;
}
