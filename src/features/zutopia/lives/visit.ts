import type { Json } from "@/lib/supabase/database.types";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";

const ORDINAL_BY_WORD: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
};

/**
 * lives/tours.metadata.visited("first", "second", "third" …)가 있으면 내한
 * 공연이다 — 몇 번째 내한인지 숫자로 돌려주고, 아니면 null. 표에 없는
 * 값이라도 visited 키가 채워져 있으면 내한 공연이긴 하므로 0(차수 미상)을
 * 돌려준다.
 */
export function parseVisitOrdinal(metadata: Json | null): number | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return null;
  }
  const visited = (metadata as Record<string, unknown>).visited;
  if (typeof visited !== "string" || visited.length === 0) return null;
  return ORDINAL_BY_WORD[visited.toLowerCase()] ?? 0;
}

/** "두 번째 내한"(ja "2回目の来韓", en "2nd Korea visit"), 차수 미상(0)이면 "내한 공연". */
export function formatVisitLabel(ordinal: number, lang: Lang = "ko"): string {
  return getDictionary(lang).lives.visit(ordinal);
}
