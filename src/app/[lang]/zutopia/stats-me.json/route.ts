import { getMyStatsData } from "@/features/zutopia/stats/data";
import { isLang, PREFIXED_LANGS } from "@/i18n/locales";

// 일본어·영어 통계의 "내 기록" 데이터(/ja/zutopia/stats-me.json·/en/…) — 한국어
// (pages)/zutopia/stats-me.json/route.ts와 같은 모양, 곡 이름·링크는 그 언어로.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LANGS.map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/[lang]/zutopia/stats-me.json">,
) {
  const { lang } = await ctx.params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  return Response.json(await getMyStatsData(lang));
}
