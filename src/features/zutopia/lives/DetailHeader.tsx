import { livesDict } from "@/i18n/dictionaries/lives";
import { zutopiaDict } from "@/i18n/dictionaries/zutopia";
import type { Lang } from "@/i18n/locales";
import type { ReactNode } from "react";
import { ARTIST } from "@/data/artist";
import { cn } from "@/lib/utils";
import { ZoomableImageGroup } from "@/components/ZoomableImageGroup";
import { SectionHeader } from "@/components/SectionHeader";
import { IconLinkButton } from "@/features/zutopia/components/IconLinkButton";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import { YouTubeIcon } from "@/components/icons/YouTubeIcon";
import { AppleMusicIcon } from "@/components/icons/AppleMusicIcon";
import { XIcon } from "@/components/icons/XIcon";
import { PlaneIcon } from "@/components/icons/PlaneIcon";
import { ExternalLinkIcon } from "@/components/icons/ExternalLinkIcon";
import { FOCUS_RING } from "@/components/button-styles";
import { LIVE_SURFACE_CLASS } from "@/features/zutopia/lives/surface";
import { parseStreamingMetadata } from "@/features/zutopia/lives/live-metadata";
import { TourPoster } from "@/features/zutopia/lives/TourPoster";
import { formatVisitLabel } from "@/features/zutopia/lives/visit";
import { TITLE_FONT_CLASS } from "@/features/zutopia/lives/title-font";
import {
  ENTRY_TYPE_DOT,
  type ZutopiaEntryType,
} from "@/features/zutopia/types";
import type { Json } from "@/lib/supabase/database.types";

export type DetailFact = { label: string; value: ReactNode };

/**
 * 투어·공연 상세 공용 머리 — 높이가 늘 같은 머리: 3:4 고정 포스터(눌러서 원본, 공연은 한 단계
 * 크게) + 제목 칸(위 한 줄에 공연 종류 점·이름과 특별 정보 — 내한은 분홍 굵은 글자 + 비행기
 * 아이콘, 한국어 제목, 아래 원제 · 아티스트), 같은 줄 오른쪽(모바일은 아래)에 정보 카드(항목
 * 이름 · 값 한 줄씩 — 투어는 기간·공연 횟수, 공연은 날짜·장소·공식 사이트 — 맨 아래 음원·X
 * 링크). 라벨은 한국어. 페이지 폭은 각 상세가 정한다.
 */
export function DetailHeader({
  lang,
  type,
  visitOrdinal,
  title,
  originalTitle,
  poster,
  posterSize = "md",
  facts,
  metadata,
}: {
  lang: Lang;
  type: ZutopiaEntryType;
  visitOrdinal: number | null;
  /** 그 언어 제목(ko 한국어, ja 원제, en 영어 — 없으면 원제) */
  title: string;
  originalTitle: string;
  poster: { src: string; alt: string; slug: string } | null;
  /** md: 투어(84·96px), lg: 공연(112·128px) — 포스터가 볼거리인 단독 공연·페스티벌은 크게 */
  posterSize?: "md" | "lg";
  facts: DetailFact[];
  metadata: Json | null;
}) {
  const text = { zutopia: zutopiaDict[lang], lives: livesDict[lang] };
  const links = streamingLinks(metadata, lang);
  return (
    <header
      className={cn(
        "flex w-full flex-col gap-3",
        "pc:flex-row pc:items-center pc:gap-6",
      )}
    >
      <div className={cn("flex min-w-0 flex-1 items-center gap-4", "pc:gap-6")}>
        {poster && <TourPoster {...poster} size={posterSize} />}
        <div className="min-w-0">
          {/* 위 한 줄 — 공연 종류(점 + 이름), 특별 정보(내한)는 분홍 굵은 글자 */}
          <p className="mb-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white/70">
              <span
                aria-hidden
                className={cn("size-2 rounded-full", ENTRY_TYPE_DOT[type])}
              />
              {text.zutopia.entryType[type]}
            </span>
            {visitOrdinal != null && (
              <span className="text-ztmy-pink inline-flex items-center gap-1.5 font-bold">
                <PlaneIcon className="size-4 shrink-0" />
                {formatVisitLabel(visitOrdinal, lang)}
              </span>
            )}
          </p>
          <h1
            title={title}
            className={cn(
              TITLE_FONT_CLASS,
              "line-clamp-2 text-lg leading-snug text-white",
              "pc:text-2xl",
            )}
          >
            {title}
          </h1>
          {/* 누구의 공연인지 본문에도 적는다 — 구조화 데이터(MusicEvent performer)와 맞추고,
          "즛토마요 + 공연명" 검색에 걸리게. */}
          <p className="truncate text-sm text-white/50">
            {originalTitle !== title && (
              <>
                <span>{originalTitle}</span>
                <span className="mx-1.5 text-white/30">·</span>
              </>
            )}
            {ARTIST.name.jp}
          </p>
        </div>
      </div>
      <dl
        className={cn(
          LIVE_SURFACE_CLASS,
          // 항목은 한 줄씩, 글자는 줄바꿈 없이 — PC는 기본 폭을 넉넉히(20rem) 주고 글자가
          // 길면 카드가 그만큼 넓어진다(제목 칸이 줄어든다). 모바일은 전체 폭.
          "flex flex-col gap-1.5 px-4 py-3 whitespace-nowrap",
          "pc:w-auto pc:max-w-md pc:min-w-80 pc:shrink-0",
        )}
      >
        {facts.map((fact) => (
          <div key={fact.label} className="flex min-w-0 items-baseline gap-2">
            <dt className="w-12 shrink-0 text-sm text-white/55">
              {fact.label}
            </dt>
            <dd className="min-w-0 truncate text-sm text-white">
              {fact.value}
            </dd>
          </div>
        ))}
        {links.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            <dt className="sr-only">{text.lives.detail.links}</dt>
            {links.map((link) => (
              <dd key={link.label}>
                <IconLinkButton
                  href={link.href}
                  icon={link.icon}
                  label={link.label}
                  tone={link.tone}
                  variant="solid"
                  size="sm"
                />
              </dd>
            ))}
          </div>
        )}
      </dl>
    </header>
  );
}

/** 정보 카드의 바깥 링크 값(공연장 지도·공식 사이트) — 밑줄 글자 + 새 창 표시. */
export function DetailLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "rounded-control inline-flex max-w-full items-center gap-1 underline decoration-white/35 underline-offset-4 transition-colors hover:decoration-white",
        FOCUS_RING,
      )}
    >
      <span className="truncate">{children}</span>
      <ExternalLinkIcon className="size-3.5 shrink-0 text-white/60" />
    </a>
  );
}

/**
 * 상세 맨 아래 "공연 정보" — Variation(특별 편성) 한 줄 + 추가 이미지 묶음. 둘 다 없으면
 * 그리지 않는다. 투어·공연 상세가 같이 쓴다.
 */
export function DetailExtras({
  lang,
  metadata,
  images,
}: {
  lang: Lang;
  metadata: Json | null;
  images: { src: string; alt: string }[];
}) {
  const { variation } = parseStreamingMetadata(metadata);
  if (!variation && images.length === 0) return null;
  return (
    <section className="flex w-full flex-col gap-3">
      <SectionHeader title={livesDict[lang].detail.info} />
      {variation && (
        <p className="text-sm break-keep text-white/80">
          <span className="mr-2 font-mono text-sm tracking-[0.2em] text-white/50 uppercase">
            Variation
          </span>
          {variation}
        </p>
      )}
      {images.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <ZoomableImageGroup
            images={images}
            thumbnailWidth={96}
            thumbnailHeight={96}
          />
        </div>
      )}
    </section>
  );
}

/** 공식 사이트 주소 → 보여 줄 이름(도메인, www. 뺌). 주소가 이상하면 그대로. */
export function siteLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function streamingLinks(metadata: Json | null, lang: Lang) {
  const text = livesDict[lang].detail;
  const { spotify, youtubeMusic, appleMusic, twit } =
    parseStreamingMetadata(metadata);
  return [
    spotify && {
      href: spotify,
      icon: SpotifyIcon,
      label: text.spotify,
      tone: "spotify" as const,
    },
    youtubeMusic && {
      href: youtubeMusic,
      icon: YouTubeIcon,
      label: text.youtubeMusic,
      tone: "youtube" as const,
    },
    appleMusic && {
      href: appleMusic,
      icon: AppleMusicIcon,
      label: text.appleMusic,
      tone: "appleMusic" as const,
    },
    twit && {
      href: twit,
      icon: XIcon,
      label: text.x,
      tone: "x" as const,
    },
  ].filter((link) => !!link);
}
