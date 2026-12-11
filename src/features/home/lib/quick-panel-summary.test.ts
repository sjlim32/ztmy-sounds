import { describe, expect, it } from "vitest";
import { getQuickPanelSummary } from "@/features/home/lib/quick-panel-summary";
import { getScheduleStatus } from "@/features/info/lib/schedule-status";
import type { ScheduleShow } from "@/features/info/schedule";
import type { TicketScheduleRound } from "@/features/info/data/ticket-schedule";
import type { GoodsSaleRound } from "@/features/info/data/goods";
import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";

const SHOWS: ScheduleShow[] = [
  {
    date: "2027-01-15",
    time: "18:00",
    venue: "히로시마 HBG 홀",
    pref: "히로시마",
    venueOriginal: "広島文化学園HBGホール",
    prefOriginal: "広島",
  },
  {
    date: "2027-01-18",
    time: "18:30",
    venue: "이치카와시 문화회관",
    pref: "치바",
    venueOriginal: "市川市文化会館 大ホール",
    prefOriginal: "千葉",
  },
];

function round(
  id: string,
  apply: [string, string],
  payment: [string, string],
): TicketScheduleRound {
  return {
    id,
    name: id,
    applyStart: `${apply[0]}+09:00`,
    applyEnd: `${apply[1]}+09:00`,
    applyLabel: "12/1(화) 20:00 ~ 12/6(일) 23:59",
    paymentStart: `${payment[0]}+09:00`,
    paymentEnd: `${payment[1]}+09:00`,
    paymentLabel: "12/12(토) 18:00 ~ 12/15(화) 23:59",
    limit: "",
  };
}

const UPGRADE = round(
  "업그레이드",
  ["2026-12-01T20:00:00", "2026-12-06T23:59:59"],
  ["2026-12-12T18:00:00", "2026-12-15T23:59:59"],
);
const GENERAL = round(
  "일반 선행",
  ["2026-11-17T20:00:00", "2026-11-29T23:59:59"],
  ["2026-12-05T18:00:00", "2026-12-08T23:59:59"],
);

const PREORDER: GoodsSaleRound = {
  id: "preorder",
  name: "프리오더 — 일반 예약 판매",
  shortName: "프리오더 (일반)",
  channel: "",
  periodLabel: "12/7(월) 20:00 ~ 12/13(일) 23:59",
  start: "2026-12-07T20:00:00+09:00",
  end: "2026-12-13T23:59:59+09:00",
  notes: [],
  link: { name: "주문", href: "https://example.com" },
};
// 링크 없는 회차(회장 판매)는 요약에 잡지 않는다.
const VENUE: GoodsSaleRound = {
  id: "venue",
  name: "회장 판매",
  channel: "",
  periodLabel: "투어 기간 중",
  start: "2026-12-09T00:00:00+09:00",
  end: "2026-12-10T23:59:59+09:00",
  notes: [],
};

function summaryAt(
  iso: string,
  rounds: TicketScheduleRound[] = [],
  goodsRounds: GoodsSaleRound[] = [],
) {
  const status = getScheduleStatus(Date.parse(`${iso}+09:00`), SHOWS);
  if (status.phase === "ended") throw new Error("ended");
  return getQuickPanelSummary(status, { shows: SHOWS, rounds, goodsRounds });
}

describe("getQuickPanelSummary", () => {
  it("굿즈 주문 마감도 해야 할 일로 보여준다", () => {
    expect(summaryAt("2026-12-09T12:00:00", [], [PREORDER, VENUE])).toEqual({
      tone: "ticket",
      main: "굿즈 주문 마감 D-4",
      sub: "프리오더 (일반) · 12/13(일) 23:59까지",
    });
  });

  it("티켓 마감과 굿즈 마감 중 이른 쪽을 대표로", () => {
    // 12/8: 일반 선행 입금(12/8 마감), 굿즈 프리오더(12/13 마감)
    const summary = summaryAt("2026-12-08T12:00:00", [GENERAL], [PREORDER]);
    expect(summary.main).toBe("입금 오늘 마감 · 외 1건");
  });

  it("굿즈 판매 시작 전에는 기다리는 일로 알린다", () => {
    expect(summaryAt("2026-12-06T12:00:00", [], [PREORDER])).toEqual({
      tone: "default",
      main: "굿즈 판매 시작 D-1",
      sub: "프리오더 (일반) · 12/7(월) 20:00",
    });
  });

  it("접수 마감을 D-day와 회차·마감 시각으로 보여준다", () => {
    expect(summaryAt("2026-12-02T15:00:00", [UPGRADE])).toEqual({
      tone: "ticket",
      main: "티켓 접수 마감 D-4",
      sub: "업그레이드 · 12/6(일) 23:59까지",
    });
  });

  it("마감 당일은 '오늘 마감'", () => {
    expect(summaryAt("2026-12-06T10:00:00", [UPGRADE]).main).toBe(
      "티켓 접수 오늘 마감",
    );
  });

  it("해야 할 일이 둘이면 마감이 이른 쪽을 대표로, 나머지는 '외 N건'", () => {
    // 12/5: 업그레이드 접수 중(12/6 마감), 일반 선행 입금 중(12/8 마감)
    const summary = summaryAt("2026-12-05T19:00:00", [GENERAL, UPGRADE]);
    expect(summary.main).toBe("티켓 접수 마감 D-1 · 외 1건");
    expect(summary.sub).toBe("업그레이드 · 12/6(일) 23:59까지");
  });

  it("입금 기간도 버튼에 보여준다", () => {
    expect(summaryAt("2026-12-07T12:00:00", [GENERAL, UPGRADE])).toEqual({
      tone: "ticket",
      main: "입금 마감 D-1",
      sub: "일반 선행 · 12/15(화) 23:59까지",
    });
  });

  it("해야 할 일이 없으면 다음 당락 발표를 알린다", () => {
    expect(summaryAt("2026-12-10T12:00:00", [UPGRADE])).toEqual({
      tone: "default",
      main: "당락 발표 D-2",
      sub: "업그레이드 · 12/12(토) 18:00",
    });
  });

  it("티켓 일이 모두 끝나면 다음 공연 날짜·도시와 공연장", () => {
    expect(summaryAt("2026-12-20T12:00:00", [UPGRADE])).toEqual({
      tone: "default",
      main: "다음 공연 · 1/15(금) 히로시마",
      sub: "히로시마 HBG 홀 · 18:00 개연",
    });
  });

  it("공연이 3일 이내면 D-day를, 하루 전이면 '내일 공연'", () => {
    expect(summaryAt("2027-01-12T12:00:00").main).toBe(
      "다음 공연 D-3 · 1/15(금) 히로시마",
    );
    expect(summaryAt("2027-01-14T12:00:00").main).toBe(
      "내일 공연 · 1/15(금) 히로시마",
    );
  });

  it("당일 개장 전에는 다음 일정과 공연장", () => {
    expect(summaryAt("2027-01-15T12:00:00")).toEqual({
      tone: "today",
      main: "다음 17:00 개장",
      sub: "히로시마 HBG 홀",
    });
  });

  it("당일 개장 후에는 지금 일정과 다음 일정", () => {
    expect(summaryAt("2027-01-15T17:30:00")).toEqual({
      tone: "today",
      main: "지금 개장",
      sub: "다음 18:00 개연 · 히로시마 HBG 홀",
    });
  });

  it("개연 후에는 공연 시작과 그다음 공연", () => {
    expect(summaryAt("2027-01-15T21:00:00")).toEqual({
      tone: "today",
      main: "공연 시작 · 18:00 개연",
      sub: "다음 공연 1/18(월) 치바",
    });
    expect(summaryAt("2027-01-18T21:00:00").sub).toBe("투어 마지막 공연");
  });

  it("공연 당일은 티켓 일보다 앞선다", () => {
    const lateRound = round(
      "일반 판매",
      ["2027-01-10T12:00:00", "2027-01-20T23:59:59"],
      ["2027-01-25T12:00:00", "2027-01-28T23:59:59"],
    );
    expect(summaryAt("2027-01-15T12:00:00", [lateRound]).tone).toBe("today");
  });
});

// quick-panel-summary-by-lang — 문구는 사전, 공연장·현은 원어(영어는 현만 로마자), 날짜는 언어별 꼴.
describe("getQuickPanelSummary 언어별", () => {
  function summaryIn(lang: Lang, iso: string) {
    const status = getScheduleStatus(Date.parse(`${iso}+09:00`), SHOWS);
    if (status.phase === "ended") throw new Error("ended");
    return getQuickPanelSummary(
      status,
      { shows: SHOWS, rounds: [], goodsRounds: [] },
      getDictionary(lang).home.quickPanel,
      lang,
    );
  }

  it("다음 공연 문구가 그 언어 사전 값", () => {
    expect(summaryIn("ja", "2026-12-20T12:00:00")).toEqual({
      tone: "default",
      main: "次の公演 · 1/15(金) 広島",
      sub: "広島文化学園HBGホール · 18:00開演",
    });
    expect(summaryIn("en", "2026-12-20T12:00:00")).toEqual({
      tone: "default",
      main: "Next show · Fri, Jan 15 · Hiroshima",
      sub: "広島文化学園HBGホール · Starts 18:00",
    });
    expect(summaryIn("ja", "2027-01-14T12:00:00").main).toBe(
      "明日公演 · 1/15(金) 広島",
    );
  });

  it("공연 당일 일정 이름도 그 언어로", () => {
    expect(summaryIn("ja", "2027-01-15T17:30:00")).toEqual({
      tone: "today",
      main: "開場中",
      sub: "次は18:00 開演 · 広島文化学園HBGホール",
    });
    expect(summaryIn("en", "2027-01-15T21:00:00")).toEqual({
      tone: "today",
      main: "Show started · 18:00 Show starts",
      sub: "Next show Mon, Jan 18 · Chiba",
    });
  });
});
