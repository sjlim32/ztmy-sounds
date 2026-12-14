"use client";

import { useCallback, useState } from "react";
import { ThumbImage } from "@/components/ThumbImage";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";
import { songDbDict } from "@/i18n/dictionaries/song-db";
import { zutopiaDict } from "@/i18n/dictionaries/zutopia";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { setlistTitles } from "@/features/zutopia/song-db/song-title";
import { groupAlbums } from "@/features/zutopia/song-db/song-album-grouping";
import { AlbumDetailPanel } from "@/features/zutopia/song-db/components/AlbumDetailPanel";
import { SongDbDrawer } from "@/features/zutopia/song-db/components/SongDbDrawer";
import {
  FilterToolbar,
  ToolbarSelect,
} from "@/features/zutopia/components/FilterToolbar";
import { FILTER_CHIP_CLASS } from "@/components/button-styles";
import type {
  AlbumGroupBy,
  AlbumWithSongs,
  SortDirection,
} from "@/features/zutopia/song-db/types";

interface AlbumListViewProps {
  albums: AlbumWithSongs[];
}

type AlbumCoverVersion = "regular" | "first-press";

// 카드마다 살짝 다른 기울기/높이를 줘서 "서랍장에 나란히 꽂힌" 느낌을 낸다 —
// index % 3 기준으로 3가지 패턴을 순환시켜 완전히 균일하게 반복되지 않게 한다.
const SHELF_TILT = ["-rotate-2", "rotate-1", "-rotate-1"];
const SHELF_LEAN = ["translate-y-0", "-translate-y-1.5", "translate-y-1"];

const COVER_VERSIONS: AlbumCoverVersion[] = ["regular", "first-press"];
const SORT_VALUES: AlbumGroupBy[] = ["type", "year"];

/** 앨범 표지 툴팁 — 위 "정규 1집", 아래 제목(ko 한국어, ja 원제, en 영어). */
function getAlbumHoverParts(
  album: AlbumWithSongs,
  lang: Lang,
  t: Pick<Dictionary, "songDb" | "zutopia">,
): {
  prefix: string;
  title: string;
  displayTitle: string;
} {
  const prefix = t.songDb.albumOrdinal(
    t.zutopia.albumTypeShort[album.album_type],
    album.album_number,
  );
  const displayTitle = setlistTitles(
    { title: album.title, titleKo: album.title_ko, titleEn: album.title_en },
    lang,
  ).primary;
  return { prefix, title: album.title, displayTitle };
}

function getAlbumCoverSrc(
  album: AlbumWithSongs,
  showBookCover: boolean,
): string | null {
  if (showBookCover) {
    return album.book_image_urls?.[0] ?? album.cover_image_url;
  }
  return album.cover_image_url;
}

export function AlbumListView({ albums }: AlbumListViewProps) {
  const { lang, t } = useI18n({ songDb: songDbDict, zutopia: zutopiaDict });
  const text = t.songDb;
  const [groupBy, setGroupBy] = useState<AlbumGroupBy>("type");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [coverVersion, setCoverVersion] =
    useState<AlbumCoverVersion>("regular");
  const showBookCover = coverVersion === "first-press";

  /**
   * 드로어 열림 상태를 로컬 state가 아니라 URL 쿼리스트링(?album=)으로
   * 들고 있는다 — 진짜 히스토리 엔트리가 되어 브라우저 뒤로가기가 저절로
   * 닫힘으로 이어지고, 드로어가 열린 채로 다른 페이지로 실제 이동해도
   * 무해한 "더미" 엔트리가 남는 문제 자체가 없어진다(SongListView 동일).
   */
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedAlbumSlug = searchParams.get("album");
  const selected =
    albums.find((album) => album.slug === selectedAlbumSlug) ?? null;

  /**
   * 매번 새 함수를 넘기면 SongDbDrawer 포커스 관리 effect가 참조 동일성
   * 때문에 열려있는 동안도 매 렌더 재실행돼 포커스가 튄다 — router는
   * Next가 항상 같은 참조를 보장하므로 이 콜백도 항상 동일하다.
   */
  const closeDrawer = useCallback(() => {
    router.back();
  }, [router]);
  const [galleryIndex, setGalleryIndex] = useState(0);

  // 앨범/마도서 버전 토글을 바꾸면 이미지 순서가 달라지므로 미니 캐러셀을
  // 0번부터 다시 시작한다. useRef가 아니라 useState로 이전 값을 비교하는
  // 렌더 중 상태 조정 패턴을 쓴다(React 공식 권장 — useRef는 Strict
  // Mode 이중 렌더에서 비멱등적이다). 드로어가 닫히는 순간(selected===null)
  // 은 비교에서 제외한다 — 포함하면 300ms 슬라이드 아웃 도중 갤러리
  // 인덱스가 먼저 0으로 튀어 엉뚱한 이미지가 사라지는 것처럼 보인다.
  const selectionKey = selected ? `${selected.id}:${showBookCover}` : null;
  const [prevSelectionKey, setPrevSelectionKey] = useState(selectionKey);
  if (selected !== null && selectionKey !== prevSelectionKey) {
    setPrevSelectionKey(selectionKey);
    if (galleryIndex !== 0) setGalleryIndex(0);
  }

  const groups = groupAlbums(albums, groupBy, sortDirection, lang);
  const directionLabel = text.direction[sortDirection];

  return (
    <div className="flex flex-col gap-6">
      {/* 곡·공연 목록과 같은 한 줄 툴바 — 앨범은 거를 것이 없어 보여 주는 방식(묶기·순서·커버)만. */}
      <FilterToolbar
        controls={
          <>
            <ToolbarSelect
              label={text.albumList.groupBy}
              value={groupBy}
              options={SORT_VALUES.map((value) => ({
                value,
                label: text.albumList.sort[value],
              }))}
              onChange={setGroupBy}
            />
            <button
              type="button"
              onClick={() =>
                setSortDirection(sortDirection === "asc" ? "desc" : "asc")
              }
              aria-label={text.directionAria(directionLabel)}
              className={FILTER_CHIP_CLASS}
            >
              {sortDirection === "asc" ? "↑" : "↓"} {directionLabel}
            </button>
            <ToolbarSelect
              label={text.albumList.cover}
              value={coverVersion}
              options={COVER_VERSIONS.map((value) => ({
                value,
                label: text.albumList.covers[value],
              }))}
              onChange={setCoverVersion}
            />
          </>
        }
        summary={text.albumCount(albums.length)}
      />

      {albums.length === 0 ? (
        <p className={cn("text-base text-white/50", "tablet:text-lg")}>
          {text.albumList.empty}
        </p>
      ) : (
        // 정렬·커버를 바꾸면 key가 바뀌어 새 결과가 살짝 올라오며 나타난다.
        <div
          key={`${groupBy}-${sortDirection}-${coverVersion}`}
          className="animate-content-in flex flex-col gap-8"
        >
          {groups.map((group) => (
            <section key={group.key}>
              <p
                className={cn(
                  "bg-ztmy-purple/15 p-1 font-mono text-lg font-semibold tracking-[0.2em] text-white/70 uppercase",
                  "tablet:text-xl tablet:p-2",
                )}
              >
                {group.label}
              </p>

              <div
                className={cn(
                  "grid gap-y-4 py-3 pr-8 pl-6",
                  "grid-cols-[repeat(auto-fill,4.5rem)]",
                  "overflow-x-clip",
                  "tablet:overflow-visible tablet:mt-3 tablet:grid-cols-[repeat(auto-fill,9.75rem)] tablet:pt-6 tablet:pr-6 tablet:pl-0 tablet:gap-y-10",
                  // PC는 목록 폭이 넓어(최대 1440px) 표지가 왼쪽에만 몰려 보이지 않게 키운다.
                  "pc:grid-cols-[repeat(auto-fill,14rem)] pc:pr-10",
                )}
              >
                {group.albums.map((album, index) => {
                  const isSelected = selected?.slug === album.slug;
                  const { prefix, title, displayTitle } = getAlbumHoverParts(
                    album,
                    lang,
                    t,
                  );
                  const coverSrc = getAlbumCoverSrc(album, showBookCover);
                  return (
                    <button
                      key={album.id}
                      type="button"
                      data-song-db-item
                      onClick={() => {
                        if (isSelected) {
                          router.back();
                          return;
                        }
                        const url = `${pathname}?album=${album.slug}`;
                        // 닫힌 상태에서 처음 열 때만 새 엔트리를 쌓는다.
                        // 이미 열린 채로 다른 앨범으로 바꿀 때는 같은
                        // 엔트리를 replace한다(SongListView 동일).
                        if (selected === null) {
                          router.push(url, { scroll: false });
                        } else {
                          router.replace(url, { scroll: false });
                        }
                      }}
                      aria-haspopup="dialog"
                      aria-pressed={isSelected}
                      aria-label={`${prefix} ${title}`}
                      className={cn(
                        "group relative h-28 w-28 cursor-help",
                        "tablet:h-44 tablet:w-44",
                        "pc:h-64 pc:w-64",
                        "transition-[transform,filter] duration-500 ease-in-out",
                        SHELF_TILT[index % SHELF_TILT.length],
                        SHELF_LEAN[index % SHELF_LEAN.length],
                        // 커버들이 책장처럼 겹쳐 있고 각자 기울어져(transform) 있어서,
                        // 뒤에 오는 커버가 앞 커버의 툴팁 위에 그려진다. 누르는
                        // 동안엔 그 커버를 맨 위로 올려 툴팁이 가려지지 않게 한다.
                        "active:z-40",
                        "tablet:hover:z-40 tablet:hover:rotate-0 tablet:hover:-translate-y-6 tablet:hover:scale-110 tablet:hover:brightness-110",
                        isSelected && "z-30 rotate-0",
                      )}
                    >
                      {coverSrc ? (
                        <ThumbImage
                          src={coverSrc}
                          displayWidth={256}
                          alt={album.title}
                          className={cn(
                            "rounded-card h-28 w-28 object-cover shadow-lg ring-1 ring-white/10",
                            "transition-shadow duration-500 ease-in-out",
                            "tablet:h-44 tablet:w-44",
                            "pc:h-64 pc:w-64",
                            "tablet:group-hover:shadow-2xl",
                            isSelected &&
                              "ring-ztmy-magenta/70 shadow-2xl ring-2",
                          )}
                        />
                      ) : (
                        <div
                          className={cn(
                            "rounded-card h-28 w-28 bg-white/5 ring-1 ring-white/10",
                            "tablet:h-44 tablet:w-44",
                            "pc:h-64 pc:w-64",
                          )}
                        />
                      )}

                      <span
                        className={cn(
                          "pointer-events-none absolute top-full left-1/2 z-10 mt-3 flex w-max max-w-60 -translate-x-1/2 translate-y-1 flex-col items-center opacity-0",
                          "rounded-control bg-black/85 px-3 py-1.5 text-xs text-white",
                          "tablet:text-sm",
                          "transition-[opacity,transform] duration-300 ease-out",
                          // 모바일엔 hover가 없어 터치 중(group-active)
                          // 에만 잠깐 보여준다 — position:absolute라
                          // 그리드 레이아웃을 건드리지 않는다.
                          "group-active:translate-y-0 group-active:opacity-100",
                          "tablet:group-hover:translate-y-0 tablet:group-hover:opacity-100",
                        )}
                      >
                        <span className="text-white/60">{prefix}</span>
                        <span>{displayTitle}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <SongDbDrawer
        selected={selected}
        onClose={closeDrawer}
        ariaLabel={selected ? text.detailsOf(selected.title) : undefined}
        contentKey={(album) => album.slug}
        renderContent={(album) => (
          <AlbumDetailPanel
            album={album}
            showBookCover={showBookCover}
            galleryIndex={galleryIndex}
            onGalleryIndexChange={setGalleryIndex}
          />
        )}
      />
    </div>
  );
}
