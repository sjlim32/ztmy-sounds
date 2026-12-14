import { diffDays } from "@/lib/ymd";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import type { AttendanceSummary } from "@/features/zutopia/attendance/summarize";
import { encodeAttendance } from "@/features/zutopia/attendance/share-code";
import { REGION_NAMES } from "./receipt-regions";

export type ReceiptLang = "en" | "ko" | "ja";

/** 영수증 품목 — 투어(tourId) 또는 투어 밖 공연(liveId) 하나. */
export interface ReceiptItem {
  key: string;
  /** 이 품목에서 처음 간 날 "YY.MM.DD" */
  firstDate: string;
  /** 마지막으로 간 날 "YY.MM.DD" — 체크한 날짜가 하루뿐이면 null */
  lastDate: string | null;
  title: string;
  /** 체크한 공연일 수(같은 날 회차는 따로 센다) */
  count: number;
  /** 날짜순, 중복 없음, 언어별 표기 */
  regions: string[];
}

/** 영수증 한 장의 내용 — 언어별 문자열까지 정해진 값. ReceiptImage가 그대로 그린다. */
export interface Receipt {
  /** 공유 코드에서 만든 6자리 — 같은 기록이면 같다 */
  no: string;
  lives: number;
  oneMan: number;
  fesEvent: number;
  /** 지역 수(원문 기준 중복 제거) */
  regions: number;
  /** 처음 간 날 오래된 것 먼저 */
  items: ReceiptItem[];
  /** 들은 곡 누적 횟수 */
  songsHeard: number;
  /** 라이브에서 처음 불린 공연일을 체크한 곡 수 */
  firstPlayed: number;
  /** 많이 들은 곡 앞 5곡 */
  mostHeard: { title: string; count: number }[];
  /** "YYYY.MM.DD" */
  firstLive: string | null;
  lastLive: string | null;
  /** 첫 공연 → 마지막 공연 날 수(같은 날이면 0) */
  days: number;
  /** 들은 곡(라이브에서 안 부른 협업곡 제외 — isExemptCollab) */
  paid: number;
  /** 못 들은 곡 */
  balanceDue: number;
}

const MOST_HEARD_COUNT = 5;

/** 고른 언어의 제목 — 비었거나 공백뿐이면 원제. 앞뒤 공백·줄바꿈은 지운다. */
export function pickTitle(
  t: { title: string; titleKo?: string | null; titleEn?: string | null },
  lang: ReceiptLang,
): string {
  const picked =
    lang === "en" ? t.titleEn : lang === "ko" ? t.titleKo : t.title;
  return picked?.trim() || t.title.trim();
}

/** 온라인 라이브의 지역 자리 표기 */
const ONLINE_REGION: Record<ReceiptLang, string> = {
  ko: "온라인",
  ja: "オンライン",
  en: "ONLINE",
};

/** 지역 표기 — ko는 한글 도시명, ja는 원문, en은 영어 표(없으면 원문). 온라인 라이브는 "온라인". */
export function regionLabel(
  unit: Pick<LiveUnit, "city" | "regionOriginal" | "online">,
  lang: ReceiptLang,
): string {
  if (unit.online) return ONLINE_REGION[lang];
  const original = unit.regionOriginal ?? unit.city;
  if (lang === "ko") return unit.city;
  if (lang === "ja")
    return unit.regionOriginal ?? REGION_NAMES[unit.city]?.ja ?? unit.city;
  return REGION_NAMES[original]?.en ?? original;
}

/** FNV-1a 32bit 해시를 6자리로. */
export function receiptNo(shareCode: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < shareCode.length; i++) {
    hash ^= shareCode.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return String(hash % 1_000_000).padStart(6, "0");
}

/** 장식 바코드 막대 폭(1~3) — seed마다 정해진 무늬. */
export function barcodeBars(seed: string, count = 48): number[] {
  let state = Number(receiptNo(seed)) + 1;
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    bars.push((state % 3) + 1);
  }
  return bars;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY.MM.DD HH:mm"(보는 사람의 로컬 시각) */
export function formatIssuedAt(date: Date): string {
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "YYYY-MM-DD" → "YY.MM.DD" */
const shortDate = (ymd: string) => ymd.slice(2).replaceAll("-", ".");
/** "YYYY-MM-DD" → "YYYY.MM.DD" */
const longDate = (ymd: string) => ymd.replaceAll("-", ".");

/**
 * 체크한 공연일로 영수증 내용을 만든다. 곡 집계는 summarizeAttendance 결과를 쓰고,
 * 품목 묶기·원맨/페스 수·지역 수·첫 공개 곡을 더한다.
 */
export function buildReceipt(input: {
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  summary: AttendanceSummary;
  firstUnitIds: Readonly<Record<string, string>>;
  lang: ReceiptLang;
}): Receipt {
  const { units, attended, summary, firstUnitIds, lang } = input;
  const checked = units
    .filter((unit) => attended.has(unit.id))
    .sort((a, b) => a.date.localeCompare(b.date));

  const groups = new Map<string, LiveUnit[]>();
  for (const unit of checked) {
    const key = unit.tourId ?? unit.liveId;
    groups.set(key, [...(groups.get(key) ?? []), unit]);
  }
  const items: ReceiptItem[] = [...groups].map(([key, list]) => {
    const first = list[0].date;
    const last = list[list.length - 1].date;
    return {
      key,
      firstDate: shortDate(first),
      lastDate: first === last ? null : shortDate(last),
      title: pickTitle(list[0], lang),
      count: list.length,
      regions: [...new Set(list.map((unit) => regionLabel(unit, lang)))],
    };
  });
  items.sort(
    (a, b) =>
      a.firstDate.localeCompare(b.firstDate) || a.title.localeCompare(b.title),
  );

  const oneMan = checked.filter((unit) => unit.type === "CONCERT").length;
  const period = summary.period;
  return {
    no: receiptNo(encodeAttendance(units, attended)),
    lives: summary.attendedCount,
    oneMan,
    fesEvent: checked.length - oneMan,
    // 지역 수는 현장 공연만(온라인 라이브는 지역이 아니라서).
    regions: new Set(
      checked
        .filter((unit) => !unit.online)
        .map((unit) => unit.regionOriginal ?? unit.city),
    ).size,
    items,
    songsHeard: summary.heard.reduce((sum, song) => sum + song.count, 0),
    firstPlayed: summary.heard.filter((song) => {
      const firstUnitId = firstUnitIds[song.id];
      return firstUnitId !== undefined && attended.has(firstUnitId);
    }).length,
    mostHeard: summary.heard.slice(0, MOST_HEARD_COUNT).map((song) => ({
      title: pickTitle(song, lang),
      count: song.count,
    })),
    firstLive: period ? longDate(period.from) : null,
    lastLive: period ? longDate(period.to) : null,
    days: period ? diffDays(period.from, period.to) : 0,
    paid: summary.heard.filter((song) => !song.collab).length,
    balanceDue: summary.unheard.length,
  };
}

/** ReceiptHangul 글꼴이 맡는 범위(receipt-fonts.mjs의 HANGUL과 같다) */
const HANGUL_RUN = /[ᄀ-ᇿ㄰-㆏가-힣]+/g;

/**
 * 글자를 한글이 이어진 부분과 나머지로 나눈다. Galmuri(한글)는 글자가 기준선 위에
 * 서고 PixelMplus(한자·가나)는 기준선 아래로 내려와서, 한글 부분만 따로 내려
 * 높이를 맞춘다(ReceiptImage의 Txt).
 */
export function splitHangul(text: string): { text: string; hangul: boolean }[] {
  const parts: { text: string; hangul: boolean }[] = [];
  let last = 0;
  for (const match of text.matchAll(HANGUL_RUN)) {
    if (match.index > last)
      parts.push({ text: text.slice(last, match.index), hangul: false });
    parts.push({ text: match[0], hangul: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), hangul: false });
  return parts;
}
