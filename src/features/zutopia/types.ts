import type { Lang } from "@/i18n/locales";
import type { ZutopiaDictionary } from "@/i18n/dictionaries/zutopia/ko";

/**
 * 공연 목록의 종류 — 투어(tours 테이블), 페스티벌(lives.type FESTIVAL), 콘서트
 * (그 밖의 모든 lives.type: CONCERT·EVENT…). 목록 필터·카드 표시·통계가 이 세
 * 가지를 쓴다(허브 카드 요약만 투어 / 그 밖 공연 두 덩어리로 센다).
 */
export type ZutopiaEntryType = "tour" | "festival" | "concert";

/** 공연 종류 이름 — 언어별 사전(zutopia.entryType). */
export function entryTypeLabel(
  type: ZutopiaEntryType,
  t: ZutopiaDictionary,
): string {
  return t.entryType[type];
}

// 종류 색 — 투어 하늘, 페스티벌 보라, 콘서트 분홍. 마젠타는 내한 태그 색이라
// 쓰지 않고, 내한 태그와 가장 자주 나란히 놓이는 투어에 마젠타와 가장 먼
// 하늘색을 준다. 점(DOT)은 상세 머리의 종류 표시(DetailHeader)가, 꽉 찬
// 면(TAG)은 목록 카드의 포스터 위 태그가 쓴다 — 포스터 위에서는 점만으로는
// 구분이 안 돼 면 전체를 종류 색으로 채운다(밝은 색 면엔 어두운 글자).
export const ENTRY_TYPE_DOT: Record<ZutopiaEntryType, string> = {
  tour: "bg-ztmy-sky",
  festival: "bg-ztmy-purple",
  concert: "bg-ztmy-pink",
};
export const ENTRY_TYPE_TAG: Record<ZutopiaEntryType, string> = {
  tour: "bg-ztmy-sky text-black/85",
  festival: "bg-ztmy-purple text-white",
  concert: "bg-ztmy-pink text-black/85",
};
// 필터·그룹·요약이 항상 이 순서로 보여주기 위한 목록.
export const ENTRY_TYPE_ORDER: ZutopiaEntryType[] = [
  "tour",
  "festival",
  "concert",
];

export interface ZutopiaEntry {
  slug: string;
  label: string;
  name: string;
  date: string;
  thumbnail: string;
  // 공연 종류 — 목록 필터·카드 태그·허브 카드 요약("투어 N · 공연 M")이 쓴다.
  // 나중에 이 카테고리처럼 나뉘지 않는 대분류가 생기면 생략해도 된다.
  type?: ZutopiaEntryType;
  // 영어 제목(lives·tours.title_en) — 영어판 목록 카드 제목. label은 한국어, name은 원제.
  titleEn?: string | null;
  // 연도 추출·정렬용 원본 ISO 날짜("YYYY-MM-DD"). `date`는 이미
  // "2026년 9월 5일" 같은 한글 표시 문자열로 가공돼 있어 파싱에 안 쓴다.
  startDate?: string;
  // 목록 카드에 날짜 옆에 표시할 도시명(한글). lives는 region 컬럼에서
  // 뽑아 채우고, tours는 위치 컬럼 자체가 없어(투어 하나가 여러 도시를
  // 돌 수 있어서) 항상 비워둔다.
  city?: string;
  // region 괄호 앞 원문("大阪 (오사카)" → "大阪") — 일본어·영어 목록 카드의 도시.
  cityOriginal?: string | null;
  // 내한 공연이면 몇 번째 내한인지(metadata.visited) — 목록 카드 강조용.
  visitOrdinal?: number | null;
  // 온라인 공연(region·live_venue가 "online") — 도시 대신 그림 위 "온라인" 태그.
  online?: boolean;
  // 취소된 공연(lives.status = 'CANCELED') — 목록에 회색·취소선으로, 누를 수 없다.
  canceled?: boolean;
}

/** 목록 카드 제목 — ko 한국어(label), ja 원제(name), en 영어 제목(없으면 원제). */
export function liveEntryTitle(
  entry: Pick<ZutopiaEntry, "label" | "name" | "titleEn">,
  lang: Lang,
): string {
  if (lang === "ja") return entry.name;
  if (lang === "en") return entry.titleEn || entry.name;
  return entry.label;
}

export interface ZutopiaCategory {
  slug: string;
  /** 이름·설명이 있는 사전 키(pages.<textKey>.label·description). */
  textKey: "lives";
  // 허브(/zutopia) 카드 배경 이미지. entries[0]의 썸네일을 빌려 쓰면 그
  // 항목이 바뀌거나 순서가 바뀔 때 카테고리 대표 이미지도 같이 흔들리므로,
  // 카테고리 자체의 고정 이미지를 따로 둔다.
  image?: string;
  // 카테고리 안의 항목 목록을 가져오는 함수. "lives"처럼 Supabase 등
  // 외부 데이터 소스를 쓸 수 있어 비동기다.
  getEntries: () => Promise<ZutopiaEntry[]>;
  // 사이트맵 lastmod용 항목 slug → 마지막 수정 시각(ISO). 없으면 lastmod를 넣지 않는다.
  getLastModified?: () => Promise<Map<string, string>>;
}

// 허브 카드 메타 문구를 만든다 — 모바일 카드 한 줄에 들어가게 짧게. type이
// 하나라도 있으면 투어와 그 밖의 공연(페스티벌·콘서트)으로 나눠 세고("투어 13
// · 공연 42", 투어는 공연일이 여럿이어도 하나), 없으면("굿즈" 같은 나중
// 카테고리) "N개 항목"으로 돌아간다.
export function summarizeEntryTypes(
  entries: ZutopiaEntry[],
  t: ZutopiaDictionary,
): string {
  const typed = entries.filter((entry) => entry.type);
  if (typed.length === 0) {
    return t.summary.items(entries.length);
  }
  const tours = typed.filter((entry) => entry.type === "tour").length;
  return [
    tours > 0 && t.summary.tours(tours),
    typed.length > tours && t.summary.lives(typed.length - tours),
  ]
    .filter(Boolean)
    .join(" · ");
}
