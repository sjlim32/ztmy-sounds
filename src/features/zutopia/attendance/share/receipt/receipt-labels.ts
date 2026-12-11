import type { ReceiptLang } from "./receipt-data";

export interface ReceiptLabels {
  no: string;
  name: string;
  lives: string;
  oneMan: string;
  fesEvent: string;
  regions: string;
  songsHeard: string;
  firstPlayed: string;
  mostHeard: string;
  firstLive: string;
  lastLive: string;
  firstToLast: string;
  days: string;
  songs: string;
  paid: string;
  balanceDue: string;
  total: string;
  seeYou: string;
}

/**
 * 영수증 항목 이름. 제목 MIDNIGHT LIVE RECEIPT, 成仏·成仏待ち, 값 PRICELESS, 즛토마요 문자
 * 줄은 모든 언어에서 같아서 여기 없다(ReceiptImage). SONGS HEARD는 누적 횟수라 한국어·
 * 日本語에 "(누적)"/"(延べ)"를 붙여 서로 다른 곡 수(PAID)와 헷갈리지 않게 한다.
 */
export const RECEIPT_LABELS: Readonly<Record<ReceiptLang, ReceiptLabels>> = {
  en: {
    no: "NO.",
    name: "NAME",
    lives: "LIVES",
    oneMan: "ONE-MAN",
    fesEvent: "FES / EVENT",
    regions: "REGIONS",
    songsHeard: "SONGS HEARD",
    firstPlayed: "FIRST PLAYED LIVE",
    mostHeard: "MOST HEARD",
    firstLive: "FIRST LIVE",
    lastLive: "LAST LIVE",
    firstToLast: "FIRST → LAST",
    days: "DAYS",
    songs: "SONGS",
    paid: "PAID 成仏",
    balanceDue: "BALANCE DUE 成仏待ち",
    total: "TOTAL",
    seeYou: "see you at the next midnight",
  },
  ko: {
    no: "NO.",
    name: "이름",
    lives: "공연",
    oneMan: "원맨",
    fesEvent: "페스 / 이벤트",
    regions: "지역",
    songsHeard: "들은 곡 (누적)",
    firstPlayed: "라이브 첫 공개",
    mostHeard: "많이 들은 곡",
    firstLive: "첫 공연",
    lastLive: "마지막 공연",
    firstToLast: "첫 공연 → 마지막",
    days: "일",
    songs: "곡",
    paid: "결제 成仏",
    balanceDue: "미결제 成仏待ち",
    total: "합계",
    seeYou: "다음 한밤중에 또 만나요",
  },
  ja: {
    no: "NO.",
    name: "NAME",
    lives: "ライブ",
    oneMan: "ワンマン",
    fesEvent: "フェス / イベント",
    regions: "地域",
    songsHeard: "聴いた曲 (延べ)",
    firstPlayed: "ライブ初披露",
    mostHeard: "よく聴いた曲",
    firstLive: "初参戦",
    lastLive: "最終参戦",
    firstToLast: "初参戦 → 最終",
    days: "日",
    songs: "曲",
    paid: "お支払い 成仏",
    balanceDue: "未払い 成仏待ち",
    total: "合計",
    seeYou: "次の真夜中でまた会いましょう",
  },
};
