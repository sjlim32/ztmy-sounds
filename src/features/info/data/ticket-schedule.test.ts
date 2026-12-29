import { describe, expect, it } from "vitest";
import {
  getDaysRemaining,
  getTicketRoundState,
  isTicketScheduleOngoing,
  TICKET_PRESALE_SCHEDULE,
} from "@/features/info/data/ticket-schedule";

const kst = (iso: string) => Date.parse(`${iso}+09:00`);

describe("getDaysRemaining", () => {
  const deadline = "2026-12-06T23:59:59+09:00";

  it("한국 날짜 차이로 센다(시각과 무관)", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-02T00:30:00"))).toBe(4);
    expect(getDaysRemaining(deadline, kst("2026-12-02T23:30:00"))).toBe(4);
  });

  it("마감 당일은 0", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-06T10:00:00"))).toBe(0);
  });

  it("지나면 0에서 멈춘다", () => {
    expect(getDaysRemaining(deadline, kst("2026-12-08T10:00:00"))).toBe(0);
  });
});

describe("TICKET_PRESALE_SCHEDULE", () => {
  const round = (id: string) => {
    const found = TICKET_PRESALE_SCHEDULE.find((item) => item.id === id);
    if (!found) throw new Error(`회차 없음: ${id}`);
    return found;
  };

  it("Upgrade 취소분 추가 추첨 — 12/19 발표 전엔 추첨 대기, 발표 뒤엔 입금 기간을 지어내지 않고 마감", () => {
    const extra = round("premium-upgrade-extra");
    expect(getTicketRoundState(extra, kst("2026-12-13T12:00:00"))).toBe(
      "applying",
    );
    expect(getTicketRoundState(extra, kst("2026-12-14T12:00:00"))).toBe(
      "drawing",
    );
    expect(getTicketRoundState(extra, kst("2026-12-19T21:00:00"))).toBe(
      "ended",
    );
  });

  it("일반 발매 매진 뒤엔 진행 중인 회차가 없고, 모든 회차에 당락 확인 링크가 남는다", () => {
    expect(isTicketScheduleOngoing(kst("2026-12-26T12:00:00"))).toBe(false);
    for (const item of TICKET_PRESALE_SCHEDULE) {
      expect(item.resultLinks).toHaveLength(2);
    }
  });

  it("Upgrade 회차는 일본 국내·해외 티켓 페이지 링크가 있다", () => {
    for (const id of ["premium-upgrade", "premium-upgrade-extra"]) {
      expect(round(id).links?.map((link) => link.href)).toHaveLength(2);
    }
  });
});
