import { describe, expect, it } from "vitest";
import { getEventCountdown } from "@/features/home/lib/event-countdown";
import type { Event } from "@/data/event";

const kst = (iso: string) => Date.parse(`${iso}+09:00`);

const base: Event = {
  label: "NEXT VISIT",
  doneLabel: "LAST VISIT",
  accent: "home",
  tourName: "",
  tourImg: "",
  tourUrl: "",
  place: "",
  placeUrl: "",
  date: "2026.10.10·11",
  time: "18:00",
};

describe("getEventCountdown", () => {
  it("시작 전엔 첫날까지 남은 시간", () => {
    const countdown = getEventCountdown(base, kst("2026-10-08T12:00:00"));
    expect(countdown.isDone).toBe(false);
    expect(countdown.daysUntilEvent).toBe(2);
    expect(countdown.remaining).toMatchObject({ days: 2, hours: 6 });
  });

  it("다일 공연은 첫날 공연이 끝나면 둘째 날로 넘어간다", () => {
    const countdown = getEventCountdown(base, kst("2026-10-10T22:00:00"));
    expect(countdown.isDone).toBe(false);
    expect(countdown.targetMs).toBe(kst("2026-10-11T18:00:00"));
  });

  it("모두 끝나면 마지막 공연일로부터 지난 시간을 센다", () => {
    const countdown = getEventCountdown(base, kst("2026-10-13T20:30:00"));
    expect(countdown.isDone).toBe(true);
    expect(countdown.targetMs).toBe(kst("2026-10-11T18:00:00"));
    expect(countdown.remaining).toMatchObject({
      isPast: true,
      days: 2,
      hours: 2,
      minutes: 30,
    });
  });

  it("투어는 다음 공연을 기준으로 하고 그 공연 정보를 준다", () => {
    const tour: Event = {
      ...base,
      date: "2027.01.15",
      endDate: "2027.01.18",
      performances: [
        {
          date: "2027-01-15",
          time: "18:00",
          venue: "A",
          pref: "a",
          venueOriginal: "A",
          prefOriginal: "広島",
        },
        {
          date: "2027-01-18",
          time: "18:30",
          venue: "B",
          pref: "b",
          venueOriginal: "B",
          prefOriginal: "千葉",
        },
      ],
    };
    const countdown = getEventCountdown(tour, kst("2027-01-16T12:00:00"));
    expect(countdown.activePerformance?.venue).toBe("B");
    expect(countdown.daysUntilEvent).toBe(2);
    expect(getEventCountdown(tour, kst("2027-01-19T12:00:00")).isDone).toBe(
      true,
    );
  });
});
