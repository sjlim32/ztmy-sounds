import { koreaDate } from "@/lib/korea-date";

export type TicketRoundState =
  "upcoming" | "applying" | "drawing" | "payment" | "ended";

export interface TicketScheduleRound {
  id: string;
  name: string;
  applyStart: string; // ISO 8601 with +09:00 timezone
  applyEnd: string;
  applyLabel: string;
  paymentStart: string;
  paymentEnd: string;
  paymentLabel: string;
  limit: string;
  links?: {
    name: string;
    href: string;
  }[];
  /** 당락 확인 페이지 — 끝난 회차에도 버튼으로 남긴다(공연 정보 티켓 탭, 상세 정보 "당락 확인" 줄). */
  resultLinks?: {
    name: string;
    href: string;
  }[];
}

export const TICKET_SCHEDULE_NOTE =
  "※ 여러 공연을 원하는 경우, 반드시 한 번의 신청에 모두 포함하여 신청해야 합니다.";

export const TICKET_PRESALE_SCHEDULE: TicketScheduleRound[] = [
  {
    id: "premium-1st",
    name: "PREMIUM 최속 선행",
    applyStart: "2026-10-16T21:00:00+09:00",
    applyEnd: "2026-10-29T23:59:59+09:00",
    applyLabel: "10/16(금) 21:00 ~ 10/29(목) 23:59",
    paymentStart: "2026-11-07T18:00:00+09:00",
    paymentEnd: "2026-11-10T23:59:59+09:00",
    paymentLabel: "11/7(토) 18:00 ~ 11/10(화) 23:59",
    limit: "1공연당 2매까지 (동반자는 비회원 가능, 지정석 접수)",
    links: [
      {
        name: "당락 확인·지불",
        href: "https://zutomayo.net/apicula-denki_apply_pre/",
      },
      {
        name: "당락 확인·지불 (해외)",
        href: "https://zutomayo.net/apicula-denki_apply_pre_en/",
      },
    ],
    resultLinks: [
      {
        name: "당락 확인 (국내)",
        href: "https://zutomayo.net/apicula-denki_apply_pre/",
      },
      {
        name: "당락 확인 (해외)",
        href: "https://zutomayo.net/apicula-denki_apply_pre_en/",
      },
    ],
  },
  {
    id: "premium-2nd",
    name: "PREMIUM 2차 선행",
    applyStart: "2026-11-07T20:00:00+09:00",
    applyEnd: "2026-11-09T23:59:59+09:00",
    applyLabel: "11/7(토) 20:00 ~ 11/9(월) 23:59",
    paymentStart: "2026-11-17T18:00:00+09:00",
    paymentEnd: "2026-11-20T23:59:59+09:00",
    paymentLabel: "11/17(화) 18:00 ~ 11/20(금) 23:59",
    limit: "1공연당 2매까지",
    links: [
      {
        name: "내국인(일본) 신청",
        href: "https://zutomayo.net/apicula-denki_apply_pre_2nd/",
      },
      {
        name: "해외 신청",
        href: "https://zutomayo.net/apicula-denki_apply_pre_en_2nd/",
      },
    ],
    resultLinks: [
      {
        name: "당락 확인 (국내)",
        href: "https://zutomayo.net/apicula-denki_apply_pre_2nd/",
      },
      {
        name: "당락 확인 (해외)",
        href: "https://zutomayo.net/apicula-denki_apply_pre_en_2nd/",
      },
    ],
  },
  {
    id: "general-fastest",
    name: "일반 최속 선행",
    applyStart: "2026-11-17T20:00:00+09:00",
    applyEnd: "2026-11-29T23:59:59+09:00",
    applyLabel: "11/17(화) 20:00 ~ 11/29(일) 23:59",
    paymentStart: "2026-12-05T18:00:00+09:00",
    paymentEnd: "2026-12-08T23:59:59+09:00",
    paymentLabel: "12/5(토) 18:00 ~ 12/8(화) 23:59",
    limit: "1공연당 4매까지",
    links: [
      {
        name: "신청 (일본 국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-is/",
      },
      {
        name: "신청 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-ogfp-en/",
      },
    ],
    resultLinks: [
      {
        name: "당락 확인 (국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-is/",
      },
      {
        name: "당락 확인 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-ogfp-en/",
      },
    ],
  },
  {
    id: "premium-upgrade",
    name: "프리미엄석 Upgrade",
    applyStart: "2026-12-01T20:00:00+09:00",
    applyEnd: "2026-12-06T23:59:59+09:00",
    applyLabel: "12/1(화) 20:00 ~ 12/6(일) 23:59",
    paymentStart: "2026-12-12T18:00:00+09:00",
    paymentEnd: "2026-12-15T23:59:59+09:00",
    paymentLabel: "12/12(토) 18:00 ~ 12/15(화) 23:59",
    limit:
      "PREMIUM 선행(1차·2차) 지정석 구매 회원 대상 (1공연당 2매, 선행에서 구매한 매수와 같은 수로 신청해야 하며 다르면 낙선 처리)",
    links: [
      {
        name: "티켓 페이지 (일본 국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup/",
      },
      {
        name: "티켓 페이지 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcupen/",
      },
    ],
    resultLinks: [
      {
        name: "당락 확인 (국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup/",
      },
      {
        name: "당락 확인 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcupen/",
      },
    ],
  },
  {
    // 2026.12.11 공지 — Upgrade 취소분·추가 추첨. 공식 페이지엔 당락 발표(12/19 20:00경
    // 예정)만 있고 입금 기간은 끝내 적히지 않아서, 발표 시각에 끝나는 것으로 둔다(입금
    // 기간을 지어내지 않게).
    id: "premium-upgrade-extra",
    name: "프리미엄석 Upgrade 추가 추첨",
    applyStart: "2026-12-12T20:00:00+09:00",
    applyEnd: "2026-12-13T23:59:59+09:00",
    applyLabel: "12/12(토) 20:00 ~ 12/13(일) 23:59",
    paymentStart: "2026-12-19T20:00:00+09:00",
    paymentEnd: "2026-12-19T20:00:00+09:00",
    paymentLabel: "12/19(토) 20:00경 발표",
    limit:
      "Upgrade 취소분 추가 추첨 — 대상·조건은 프리미엄석 Upgrade와 같음 (PREMIUM 선행 지정석 구매 회원, 1회 신청에 1공연, 구매한 매수 전부)",
    links: [
      {
        name: "티켓 페이지 (일본 국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup2/",
      },
      {
        name: "티켓 페이지 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup2en/",
      },
    ],
    resultLinks: [
      {
        name: "당락 확인 (국내)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup2/",
      },
      {
        name: "당락 확인 (해외)",
        href: "https://w.pia.jp/v/zutomayo27hall-fcup2en/",
      },
    ],
  },
];

/**
 * 일반 발매(선착순) — 추첨·입금 기간이 없어 위 선행 회차와 따로 둔다. 12/26 10:00에
 * 시작해 같은 날 전 36공연 매진이 공지됐다(공식 투어 페이지 2026.12.26).
 */
export const TICKET_GENERAL_SALE = {
  name: "일반 발매 (선착순)",
  statusLabel: "전 공연 매진",
  startLabel: "12/26(토) 10:00",
  resultLabel: "전 36공연 매진 (12/26 공지)",
  limit: "지정석만 9,900엔 (소비세 포함), 1인 1공연당 4매까지",
};

/**
 * 현지(JST/KST) 기준 티켓 회차의 현재 상태를 계산한다.
 */
export function getTicketRoundState(
  round: TicketScheduleRound,
  nowMs: number,
): TicketRoundState {
  const applyStartMs = Date.parse(round.applyStart);
  const applyEndMs = Date.parse(round.applyEnd);
  const paymentStartMs = Date.parse(round.paymentStart);
  const paymentEndMs = Date.parse(round.paymentEnd);

  if (nowMs < applyStartMs) return "upcoming";
  if (nowMs <= applyEndMs) return "applying";
  if (nowMs < paymentStartMs) return "drawing";
  if (nowMs <= paymentEndMs) return "payment";
  return "ended";
}

/**
 * 마감일까지 남은 일수(D-Day)를 한국 날짜 기준으로 센다 — 마감 당일은 0
 * ("오늘 마감"). 남은 시간을 하루 단위로 올림하면 23:59 마감인 날 낮에도
 * D-1이 되어 당일을 "오늘"로 보여줄 수 없다.
 */
export function getDaysRemaining(targetIso: string, nowMs: number): number {
  const days =
    (Date.parse(koreaDate(new Date(Date.parse(targetIso)))) -
      Date.parse(koreaDate(new Date(nowMs)))) /
    86_400_000;
  return Math.max(0, days);
}

/** 티켓 접수가 하나라도 아직 끝나지 않았는지(입금 기간까지 포함). */
export function isTicketScheduleOngoing(nowMs: number): boolean {
  return TICKET_PRESALE_SCHEDULE.some(
    (round) => getTicketRoundState(round, nowMs) !== "ended",
  );
}
