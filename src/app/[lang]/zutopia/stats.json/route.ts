import { getStatInput } from "@/features/zutopia/stats/data";
import {
  buildStatSections,
  buildStatSummary,
  fullTables,
} from "@/features/zutopia/stats/compute";
import { isLang, PREFIXED_LANGS } from "@/i18n/locales";

// 일본어·영어 통계의 전체 순위(/ja/zutopia/stats.json·/en/…) — 한국어
// (pages)/zutopia/stats.json/route.ts와 같은 모양, 문구·이름은 그 언어로.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LANGS.map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/[lang]/zutopia/stats.json">,
) {
  const { lang } = await ctx.params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  const input = await getStatInput();
  const [sections, summary] = [
    buildStatSections(input, lang),
    buildStatSummary(input, lang),
  ];
  return Response.json({
    ...fullTables(sections),
    [summary.missing.id]: summary.missing.rows,
    [summary.selectedMissing.id]: summary.selectedMissing.rows,
  });
}
