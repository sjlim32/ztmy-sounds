import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import { getStatSections, getStatSummary } from "@/features/zutopia/stats/data";
import { previewSections } from "@/features/zutopia/stats/compute";
import { StatsView } from "@/features/zutopia/stats/components/StatsView";

/** 메타데이터 — 언어별 제목·설명과 언어판 주소. */
export function statsMetadata(lang: Lang): Metadata {
  const text = getDictionary(lang).pages.stats;
  return {
    title: text.title,
    description: text.description,
    alternates: pageAlternates("/zutopia/stats", lang),
  };
}

/** 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export async function StatsPage({ lang }: { lang: Lang }) {
  const [sections, summary] = await Promise.all([
    getStatSections(lang),
    getStatSummary(lang),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">{getDictionary(lang).pages.stats.h1}</h1>
      <StatsView
        sections={previewSections(sections)}
        // 세트리스트가 없는·선택곡을 모르는 공연 목록은 옆 창을 열 때 stats.json에서 받는다.
        summary={{
          ...summary,
          missing: { ...summary.missing, rows: [] },
          selectedMissing: { ...summary.selectedMissing, rows: [] },
        }}
      />
    </div>
  );
}
