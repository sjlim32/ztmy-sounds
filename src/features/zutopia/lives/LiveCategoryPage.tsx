import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ZUTOPIA_CATEGORIES,
  categoryText,
  getZutopiaCategory,
} from "@/features/zutopia/registry";
import { LiveListView } from "@/features/zutopia/lives/components/LiveListView";
import { getCanceledLiveEntries } from "@/features/zutopia/lives/data";
import type { ZutopiaCategory } from "@/features/zutopia/types";

/** 카테고리 목록(한국어·언어판 page·layout의 generateStaticParams). */
export function categoryParams() {
  return ZUTOPIA_CATEGORIES.map((category) => ({ category: category.slug }));
}

/** 카테고리 레이아웃 메타데이터 — 상세 페이지 제목에도 사이트명이 붙게 템플릿을 다시 건다. */
export function categoryLayoutMetadata(lang: Lang, slug: string): Metadata {
  const category = getZutopiaCategory(slug);
  if (!category) return {};
  const { label, description } = categoryText(category, lang);
  return {
    title: {
      default: label,
      template: `%s | ${getDictionary(lang).common.siteName}`,
    },
    description,
  };
}

/** 카테고리 목록 페이지 메타데이터 — 언어판 주소. */
export function categoryPageMetadata(lang: Lang, slug: string): Metadata {
  return { alternates: pageAlternates(`/zutopia/${slug}`, lang) };
}

/** 카테고리 목록 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export async function LiveCategoryPage({
  lang,
  categorySlug,
}: {
  lang: Lang;
  categorySlug: string;
}) {
  const category = getZutopiaCategory(categorySlug);
  if (!category) notFound();
  const text = getDictionary(lang).pages.lives;
  return (
    <>
      {/* 페이지 이름·구역은 헤더(SiteHeader)가 보여줘서 제목은 화면 읽기·검색 노출용. */}
      <h1 className="sr-only">{text.h1(categoryText(category, lang).label)}</h1>
      <CategoryContent category={category} lang={lang} />
    </>
  );
}

async function CategoryContent({
  category,
  lang,
}: {
  category: ZutopiaCategory;
  lang: Lang;
}) {
  const entries = await category.getEntries();

  if (entries.length === 0) {
    return (
      <p className={cn("text-base text-white/50", "tablet:text-lg")}>
        {getDictionary(lang).pages.lives.empty}
      </p>
    );
  }

  // "lives" 카테고리는 형식(페스티벌/공연)·연도 필터가 있는 전용 목록
  // 뷰를 쓴다 — 다른 카테고리가 생기면 그때 자기 형식에 맞는 뷰를 고르면
  // 되고, 지금은 이 분기 하나로 충분하다(카테고리가 하나뿐이라 범용 플러그인
  // 구조를 미리 만들지 않는다).
  if (category.slug === "lives") {
    // 취소된 단독 공연은 목록 화면에만 회색·취소선으로 끼운다(누를 수 없음) —
    // 상세 페이지·사이트맵·검색이 같이 쓰는 getEntries엔 넣지 않는다.
    // slug가 겹치는 취소 공연(연기 전 날짜 등)은 빼서 목록의 key·포스터 전환
    // 이름이 겹치지 않게 한다 — 같은 slug는 첫 항목 하나만.
    const seen = new Set(entries.map((entry) => entry.slug));
    const canceled = (await getCanceledLiveEntries()).filter((entry) => {
      if (seen.has(entry.slug)) return false;
      seen.add(entry.slug);
      return true;
    });
    const withCanceled = [...entries, ...canceled].sort((a, b) =>
      (b.startDate ?? "").localeCompare(a.startDate ?? ""),
    );
    return <LiveListView categorySlug={category.slug} entries={withCanceled} />;
  }

  return (
    <ul
      className={cn(
        "grid gap-4",
        "tablet:grid-cols-2",
        "pc:grid-cols-3",
        "wide:grid-cols-4",
      )}
    >
      {entries.map((entry) => (
        <li key={entry.slug}>
          <Link
            href={`/zutopia/${category.slug}/${entry.slug}`}
            className="group rounded-card shadow-card relative block aspect-square overflow-hidden bg-black/30"
          >
            {entry.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={entry.thumbnail}
                alt={entry.name}
                loading="lazy"
                className="h-full w-full object-cover transition-opacity group-hover:opacity-80"
              />
            ) : (
              <div className="h-full w-full bg-white/5" />
            )}
            {/* 제목/날짜를 이미지 위에 얹으므로, 밑에서 위로 어두워지는
            스크림이 있어야 밝은 이미지 위에서도 글자가 읽힌다. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/80 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="hover:text-ztmy-pink text-lg font-semibold text-white transition-colors">
                {entry.label}
              </p>
              <p className="mt-1 text-sm text-white/70">{entry.date}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
