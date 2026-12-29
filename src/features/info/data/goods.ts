// 「アピクラ電機」 LÚ.NIM.LÀL 굿즈 — 출처: 공식 공지 https://zutomayo.net/news/669
// (투어 특설 페이지 https://zutomayo.net/apicula/ 의 굿즈 구역은 같은 목록을
// 스크립트로 불러와 그리므로, 원문 확인은 공지 쪽이 편하다.)
// 첫 3개 회장의 넷오더·회장 판매 시각은 https://zutomayo.net/news/671 (12/24 시간 변경판).

export const GOODS_NEWS_URL = "https://zutomayo.net/news/669";
export const GOODS_PREORDER_URL =
  "https://zutomayomart.net/product/list?tag_codes=ZMT-T-049";

export type GoodsRoundState = "upcoming" | "open" | "rolling" | "ended";

export interface GoodsSaleRound {
  id: string;
  name: string;
  /** 홈 공연 안내 버튼 둘째 줄처럼 좁은 자리용 이름(없으면 name) */
  shortName?: string;
  /** 어디서 사고 어떻게 받는지 */
  channel: string;
  periodLabel: string;
  /** ISO 8601(+09:00). 없으면 시작이 아직 정해지지 않은(순차 공지) 회차 */
  start?: string;
  /** ISO 8601(+09:00). 없으면 끝이 정해지지 않은(재고가 있는 동안) 회차 */
  end?: string;
  delivery?: string;
  notes: string[];
  /**
   * 온라인 주문 페이지 — 판매 중일 때만 버튼으로 보인다. 링크가 있는 회차(직접
   * 주문해야 하는 회차)만 홈 공연 안내 요약에 시작·마감 일정으로 잡힌다.
   */
  link?: { name: string; href: string };
}

export const GOODS_SALE_SCHEDULE: GoodsSaleRound[] = [
  {
    id: "jacket-presale",
    name: "스타잔·봄버 재킷 선행",
    shortName: "스타잔·봄버 선행",
    channel: "ZUTOMAYO MART · PREMIUM 회원 한정 · 수량 한정",
    periodLabel: "12/4(금) 20:00 ~ 12/5(토) 19:59",
    start: "2026-12-04T20:00:00+09:00",
    end: "2026-12-05T19:59:59+09:00",
    delivery: "일본 국내 2027년 1월 하순 · 해외 1월 하순~2월 상순 이후",
    notes: [
      "대상: Electric Stadium Jumper (Beige/Moss Green/Black), APICULA Gimmick BOMBER JK (Charcoal/Steel Blue)",
      "상한에 닿으면 종료, 다른 상품과 함께 구매 불가",
      "같은 상품은 이어지는 프리오더에서도 살 수 있음(국내 2/11경 도착)",
    ],
    link: { name: "프리오더 주문 페이지", href: GOODS_PREORDER_URL },
  },
  {
    id: "preorder-premium",
    name: "프리오더 — PREMIUM 회원 수주생산",
    shortName: "프리오더 (회원)",
    channel: "ZUTOMAYO MART · 배송 수령",
    periodLabel: "12/5(토) 20:00 ~ 12/7(월) 19:59",
    start: "2026-12-05T20:00:00+09:00",
    end: "2026-12-07T19:59:59+09:00",
    delivery: "2027/2/11(목·공휴일)경 · 해외는 2월 중순~하순 이후 순차 발송",
    notes: ["기간 안 주문분은 전부 제작 (일부 상품은 수량 상한 있음)"],
    link: { name: "프리오더 주문 페이지", href: GOODS_PREORDER_URL },
  },
  {
    id: "preorder-general",
    name: "프리오더 — 일반 예약 판매",
    shortName: "프리오더 (일반)",
    channel: "ZUTOMAYO MART · 배송 수령",
    periodLabel: "12/7(월) 20:00 ~ 12/20(일) 23:59 (연장)",
    start: "2026-12-07T20:00:00+09:00",
    end: "2026-12-20T23:59:59+09:00",
    delivery: "2027/2/11(목·공휴일)경 · 해외는 2월 중순~하순 이후 순차 발송",
    notes: [
      "처음 12/13(일) 23:59까지였으나 12/20(일) 23:59까지 연장",
      "수주생산이 아니라 상한에 닿으면 종료",
      "투어 시작 전에 받지 못하므로, 1/15~2/6 공연에서 필요하면 넷오더(회장 수령)나 회장 판매를 이용",
    ],
    link: { name: "프리오더 주문 페이지", href: GOODS_PREORDER_URL },
  },
  {
    id: "net-order",
    name: "넷오더 — 회장 수령",
    channel: "ZUTOMAYO MART에서 미리 결제 · 공연장에서 수령",
    periodLabel: "각 공연 3~4일 전 ~ 전날 (순차 공지)",
    end: "2027-05-22T23:59:59+09:00",
    notes: [
      "1/15 히로시마·1/18·19 치바·1/21 도쿄(하치오지): 일반 접수 12/18(금) 20:00부터(회원은 12/17 20:00부터), 마감은 히로시마 1/14(목)·치바 1/17(일)·하치오지 1/20(수) 23:59",
      "수령 시작: 히로시마 10:00, 치바 1/18 14:30·1/19 13:00(앞당겨짐), 하치오지 15:00 — 종연 후까지. 이미 예약한 사람도 빈 시간대면 주문 내역에서 수령 시간을 바꿀 수 있음",
      "티켓이 없어도 주문 가능(개장 후·종연 후 수령은 당일 티켓 소지자만), 주문마다 시스템 이용료 220엔",
      "확정 후 취소·수령일 변경 불가, 접수 수량과 수령 시간대마다 상한 있음",
    ],
  },
  {
    id: "venue",
    name: "회장 판매",
    channel: "투어 각 공연장",
    periodLabel: "투어 기간 중 (1/15 ~ 5/23)",
    start: "2027-01-15T00:00:00+09:00",
    end: "2027-05-23T23:59:59+09:00",
    notes: [
      "판매 시작: 1/15 히로시마 10:00, 1/18 치바 14:30, 1/19 치바 13:00(앞당겨짐), 1/21 하치오지 15:00 — 종연 후까지, 개장 30분 전부터 개장까지는 쉼. 이후 회장은 추후 공지",
      "개장 전에는 티켓이 없어도 구매 가능, 개장 후·종연 후는 당일 티켓 소지자만. 재고 한정",
      "스타잔·봄버 재킷 회장 판매는 2027년 3월 말까지 예정",
      "Limited Color·온라인 한정 상품은 회장에서 팔지 않음",
      "넷오더·회장 판매부터 추가: APICULA Sticker Set 2,000엔, APICULA Gacha 500엔(회장 기계는 500엔 동전만)",
    ],
  },
  {
    id: "stock",
    name: "재고 판매",
    channel: "ZUTOMAYO MART · 배송 수령",
    periodLabel: "2월 하순경 ~ 재고가 있는 동안",
    start: "2027-02-21T00:00:00+09:00",
    notes: ["투어 기간 중~종료 후 순차 판매"],
  },
];

export const GOODS_NOTES = [
  "Limited Color·온라인 한정 상품은 ZUTOMAYO MART에서만 판매합니다(회장 판매 없음). 꼭 사려면 프리오더로 주문하세요.",
  "프리오더에서 품절된 상품도 넷오더·회장 판매로 살 수 있습니다(Limited Color·온라인 한정 제외).",
  "일부 상품은 PREMIUM 회원 한정이며, 회원 기간·회원 한정 상품 구매에는 회원 인증이 필요합니다.",
  "장바구니에 담는 것만으로는 확보되지 않고, 주문을 완료해야 구매가 성립합니다.",
  "일본 밖에 살아도 구매할 수 있습니다.",
  "원자재 가격 상승으로 일부 상품의 가격이 올랐습니다.",
];

/** 시각 기준 회차 상태. 시작이 정해지지 않은 회차는 끝나기 전까지 "rolling"(순차 공지). */
export function getGoodsRoundState(
  round: GoodsSaleRound,
  nowMs: number,
): GoodsRoundState {
  if (round.end && nowMs > Date.parse(round.end)) return "ended";
  if (!round.start) return "rolling";
  if (nowMs < Date.parse(round.start)) return "upcoming";
  return "open";
}

/** 아직 끝나지 않은 굿즈 판매 회차가 있는지 — 홈 공연 안내 패널에 구역을 둘지. */
export function isGoodsScheduleOngoing(nowMs: number): boolean {
  return GOODS_SALE_SCHEDULE.some(
    (round) => getGoodsRoundState(round, nowMs) !== "ended",
  );
}

// ─── 상품 목록 ─────────────────────────────────────────────

export interface GoodsVariant {
  name: string;
  /** ZUTOMAYO MART에서만 파는 한정 색 */
  limited?: boolean;
}

export interface GoodsItem {
  name: string;
  /** 이름 뒤 괄호에 붙는 짧은 풀이(일본어 이름·공구류) */
  note?: string;
  price: number;
  variants?: GoodsVariant[];
  premiumOnly?: boolean;
  onlineOnly?: boolean;
}

export interface GoodsCategory {
  id: string;
  label: string;
  items: GoodsItem[];
}

const v = (name: string, limited = false): GoodsVariant => ({ name, limited });

export const GOODS_LINEUP: GoodsCategory[] = [
  {
    id: "tops",
    label: "상의",
    items: [
      {
        name: "APICULA Tour Tee",
        price: 5900,
        variants: [v("Black"), v("Moss Green"), v("Dark Navy", true)],
      },
      {
        name: "Bee Short Sleeve Sweatshirt",
        price: 6900,
        variants: [v("Off White x Red", true), v("Brown"), v("Navy")],
      },
      {
        name: "ZTMY Tie Neck Print Tee",
        price: 5900,
        variants: [v("White"), v("Navy", true)],
      },
      {
        name: "Akanesasu Long Sleeve Tee",
        price: 6900,
        variants: [v("White"), v("Navy")],
      },
      {
        name: "MEDIA NOX SEMPER Vintage Sweatshirt",
        price: 9200,
        variants: [v("Enmi White"), v("Dokuso Black"), v("Honey Butter", true)],
      },
      {
        name: "Research Zip Up Shirt",
        price: 12800,
        variants: [v("White"), v("Charcoal", true), v("Moss Green", true)],
      },
      {
        name: "SHOGA_ST Bee Mohair Knit",
        price: 12800,
        variants: [v("Cream"), v("Gray")],
      },
      {
        name: "Laboratory Docking Shirt Hoodie",
        price: 24800,
        variants: [v("Ivory"), v("Vintage Black"), v("Gray", true)],
      },
    ],
  },
  {
    id: "outer",
    label: "아우터",
    items: [
      {
        name: "Electric Stadium Jumper",
        price: 39200,
        premiumOnly: true,
        variants: [v("Beige", true), v("Moss Green"), v("Black")],
      },
      {
        name: "APICULA Gimmick BOMBER JK",
        price: 29800,
        variants: [v("Charcoal"), v("Steel Blue", true)],
      },
      {
        name: "LÚ.NIM.LÀL Raglan Blouson",
        price: 15800,
        variants: [v("Honey"), v("Purple", true), v("Black", true)],
      },
      {
        name: "Workers Stand Collar Jacket",
        price: 19600,
        variants: [v("Black"), v("Moss Green", true), v("Steel Blue", true)],
      },
      {
        name: "LÚ.NIM.LÀL Gimmick Vest",
        price: 19400,
        variants: [v("Black", true), v("Moss Green"), v("Light Blue", true)],
      },
    ],
  },
  {
    id: "bottoms",
    label: "하의",
    items: [
      {
        name: "APICULA Three Tuck Wide Pants",
        price: 14500,
        variants: [v("Black", true), v("Charcoal"), v("Moss Green", true)],
      },
      {
        name: "LÚ.NIM.LÀL Overalls",
        price: 18800,
        variants: [v("Beige", true), v("Moss Green"), v("Olive", true)],
      },
    ],
  },
  {
    id: "accessories",
    label: "가방·모자·소품",
    items: [
      {
        name: "YO-HO-UNIGURI Tote Bag",
        price: 6700,
        variants: [v("Vintage Red"), v("Moss Green")],
      },
      {
        name: "APICULA Waist Pack",
        price: 7200,
        variants: [v("Black"), v("Moss Green")],
      },
      {
        name: "APICULA Beanie (Minimal)",
        price: 4200,
        variants: [v("Black", true)],
      },
      {
        name: "APICULA Beanie (Guitar_Printed)",
        price: 4200,
        variants: [v("Cream")],
      },
      {
        name: "Bee Flight Cap with Goggles",
        price: 6800,
        variants: [v("Olive & Black", true), v("Navy & Honey")],
      },
      {
        name: "ZTMY Rope Strap",
        price: 3900,
        variants: [v("Navy"), v("Cream", true)],
      },
      {
        name: "APICULA-DENKI Company Tie",
        price: 9400,
      },
      { name: "APICULA Towel", price: 2500 },
      { name: "APICULA Shopping Bag", price: 500 },
      { name: "APICULA Ring Note", price: 1800 },
      {
        name: "ZTMY Carabiner",
        price: 2000,
        variants: [v("Industrial Green")],
      },
    ],
  },
  {
    id: "goods",
    label: "잡화·피규어",
    items: [
      {
        name: "NIRACHAN mini NUI",
        price: 2700,
        variants: [v("ミラーチューン"), v("暗く黒く"), v("イチジク煙")],
      },
      {
        name: "GRAY-KUN mini NUI",
        price: 2700,
        variants: [v("ミラーチューン")],
      },
      { name: "NIRACHAN Soft Vinyl Figure", price: 1200 },
      { name: "Knitting Keychain (UNIGURI)", price: 2800 },
      {
        name: "APICULA-DENKI Plug Keychain",
        price: 1800,
      },
      {
        name: "FIGHT THE SHAMOJI",
        price: 1200,
        variants: [v("Creamy Honey")],
      },
      {
        name: "SHAMOJI'S RING LIGHT",
        price: 1300,
        variants: [v("Honeycomb")],
      },
      {
        name: "APICULA-DENKI Crimping Pliers",
        note: "압착 펜치",
        price: 3800,
        onlineOnly: true,
      },
      {
        name: "APICULA-DENKI Toolbox",
        note: "공구함",
        price: 4500,
        onlineOnly: true,
      },
      {
        name: "APICULA-DENKI Steel Tape Measure",
        note: "줄자",
        price: 2500,
      },
      {
        name: "アピクラ養蜂場特製くりーみぃはちみつ",
        note: "아피쿠라 양봉장 크리미 꿀",
        price: 1800,
      },
      { name: "ZUTOMAYO CARD 5 BASIC PACK", price: 500 },
    ],
  },
];

export const GOODS_LOOKBOOK = Array.from({ length: 9 }, (_, index) => ({
  src: `/assets/info/apicula-denki_look-${String(index + 1).padStart(2, "0")}.webp`,
  alt: `「アピクラ電機」 굿즈 룩북 ${index + 1}`,
}));

export function formatYen(price: number): string {
  return `${price.toLocaleString("ko-KR")}엔`;
}
