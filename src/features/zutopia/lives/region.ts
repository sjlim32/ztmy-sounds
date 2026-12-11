import { livesKo } from "@/i18n/dictionaries/lives/ko";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";
import { placeName } from "@/features/zutopia/place-names";
// 공연 지역·장소 표기(순수 함수) — 서버 전용 조회(lives/data.ts)와 화면·순수 계산
// (DefaultLiveContent, json-ld.ts, live-history, stats)이 같이 쓰려고 따로 둔다.

/**
 * 온라인 공연의 지역·장소 표기(한국어) — DB의 region·live_venue가 "online"인 공연. 데이터
 * 값(city)으로도 쓰여 한국어 고정이고, 화면은 displayCity·displayVenueText로 언어별로.
 */
export const ONLINE_LABEL = livesKo.online;

/** region·live_venue 값이 온라인 공연 표시("online", 대소문자 무관)인지. */
export function isOnlineText(text: string | null | undefined): boolean {
  return text?.trim().toLowerCase() === "online";
}

/** 온라인 공연인지 — region·live_venue 둘 중 하나라도 "online"이면. */
export function isOnlineLive(live: {
  region?: string | null;
  live_venue?: string | null;
}): boolean {
  return isOnlineText(live.region) || isOnlineText(live.live_venue);
}

/** 장소 표기 — "online"이면 "온라인 라이브", 그 밖엔 그대로. */
export function displayVenue(venue: string): string {
  return isOnlineText(venue) ? ONLINE_LABEL : venue;
}

// "大阪 (오사카)" → { city: "오사카", original: "大阪" }. 괄호가 없으면 원본을
// 그대로 city로 쓴다. "online"이면 { city: "온라인 라이브", original: null }.
// 마지막 괄호 안에 괄호가 한 겹 더 있어도 된다 — "幕張メッセ (1~11ホール) (마쿠하리
// 멧세(1~11홀))" → original "幕張メッセ (1~11ホール)".
export function splitRegion(region: string): {
  city: string;
  original: string | null;
} {
  if (isOnlineText(region)) return { city: ONLINE_LABEL, original: null };
  const match = region.match(/^(.*\S)\s*\(((?:[^()]|\([^()]*\))*)\)\s*$/);
  return match
    ? { city: match[2], original: match[1] }
    : { city: region, original: null };
}

/**
 * 화면의 도시 이름 — ko 한글 도시명, ja·en은 원문(大阪), 원문이 없으면 지명 대응표
 * (서울 → ソウル·Seoul), 온라인이면 언어별 "온라인 라이브".
 */
export function displayCity(
  city: string,
  original: string | null | undefined,
  lang: Lang,
): string {
  if (city === ONLINE_LABEL) return getDictionary(lang).lives.online;
  if (lang === "ko") return city;
  return original ?? placeName(city, lang);
}

/**
 * lives.region은 "大阪 (오사카)"처럼 "원어 (한글)" 형식이다 — 목록 카드엔
 * 한글 도시명만 보여준다. 괄호가 없는(패턴에 안 맞는) 값은 원본 그대로
 * 돌려준다.
 */
export function extractKoreanCity(region: string): string {
  return splitRegion(region).city;
}
