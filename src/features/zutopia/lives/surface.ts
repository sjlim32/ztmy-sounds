/**
 * 공연·투어 상세의 카드 면 — 사이트 공용 카드 면 토큰(globals.css의 surface: 어두운 면
 * 검정 55% + 흐림 + 그림자). 상세 머리 정보 카드(DetailHeader), 세트리스트(Setlist), 투어
 * 공연일 목록(TourDateNav)이 같이 쓴다.
 */
export const LIVE_SURFACE_CLASS = "surface";

/**
 * 공연·투어 상세의 작은 태그(선택곡·DAY 1·DAY 2·ENCORE·내한) — 가이드 곡 목록의
 * 중요도 배지와 같은 모양: 알약·테두리 없이 각진(rounded-tag) 옅은 면 + 같은
 * 계열 글자. 높이를 20px로 고정해 줄마다 같은 크기로 선다.
 */
export const LIVE_TAG_CLASS =
  "inline-flex h-5 shrink-0 items-center rounded-tag px-1.5 text-xs leading-none font-bold whitespace-nowrap";

export const LIVE_TAG_TONE = {
  /** 선택곡 — 선택곡 줄은 행도 옅은 하늘색이라 면을 조금 더 진하게. */
  selected: "bg-ztmy-sky/25 text-ztmy-sky",
  /** 일차 — 날마다 다른 색(1일차 분홍, 2일차 보라, 이후 반복). */
  day: ["bg-ztmy-pink/30 text-ztmy-pink", "bg-ztmy-purple/45 text-white"],
  encore: "bg-ztmy-sun/15 text-ztmy-sun",
  /** 미공개곡 — DAY(분홍·보라)·선택곡(하늘)·ENCORE(노랑)와 겹치지 않게 흰 계열. */
  unreleased: "bg-white/15 text-white",
  /**
   * 특별 편성(short·acoustic·jazz…) — 속이 빈 테두리 태그. 부가 정보라 색 없이 가볍게, 색이 찬
   * 다른 태그(DAY·선택곡·ENCORE·미공개)와 모양으로 구분한다. 제목 바로 뒤에 붙는다(SongLink).
   */
  variation: "border border-white/35 font-semibold text-white/80",
  /**
   * 내한 — 눈에 띄어야 해서 꽉 찬 면. 홈 화면의 내한(NEXT VISIT) 색과 같은
   * 마젠타(원정은 하늘색). 노랑은 ENCORE에만 쓴다.
   */
  visit: "bg-ztmy-magenta text-white",
  /** 공연 취소 — 취소선과 같은 빨강. */
  canceled: "bg-red-500/20 text-red-400",
} as const;

/**
 * 취소된 공연(lives.status = 'CANCELED')의 글자 — 회색 + 빨간 취소선. 공연 목록
 * 카드·행과 투어 공연일 행이 같이 쓴다. 취소선은 화면 읽기에 안 읽히니 "공연 취소"
 * 태그(LIVE_TAG_TONE.canceled)를 함께 단다.
 */
export const CANCELED_TEXT_CLASS =
  "text-white/40 line-through decoration-red-500 decoration-2";
