import { ARTIST } from "@/data/artist";
import type { HomeDictionary } from "./ko";

export const homeEn: HomeDictionary = {
  tagline: "ZUTOMAYO fan page",
  heading: ` — ${ARTIST.name.jp} (${ARTIST.name.en}) unofficial fan page`,
  nav: {
    guide: "Call guide",
    slam: "Slam guide",
    info: "Show info",
    zutopia: "ZUTOPIA",
  },
  countdown: {
    sinceLast: {
      home: "Since the last show in Korea",
      away: "Since the last show in Japan",
    },
    waitNext: {
      home: "Stay tuned for the next show in Korea",
      away: "Stay tuned for the next show in Japan",
    },
    started: "The show has started!",
    until: "Until showtime",
    days: "d",
  },
  nationwide: (desc: string) => `${desc} nationwide`,
  practice: {
    label: "Practice now",
    continue: "Continue practicing",
    continueEmpty: "Open a song and you can pick up from here",
    essential: "Must-know songs",
    continueChip: "Continue",
    essentialChip: "Must-know",
  },
  quickPanel: {
    title: "Show info",
    todayBadge: "Show today",
    timetableToday: "Today's timetable",
    timetableNext: "Next show timetable",
    tickets: "Ticket schedule",
    goods: "Merch sales schedule",
    tableToggle: (open: boolean) =>
      open ? "Hide tour schedule" : "Show tour schedule",
    tourSchedule: "Tour schedule",
    officialTour: "Official tour page",
    notes: [
      "※ Doors open 1 hour before showtime.",
      "※ Preschool children are not admitted.",
    ],
    kind: { matsuri: "Festival", gather: "Meetup", concert: "Show" },
    items: { open: "Doors open", start: "Show starts" },
    nowBadge: "Now",
    nextBadge: "Next",
    todayRow: "Today",
    nextRow: "Next show",
    showWhen: (date: string, pref?: string) =>
      pref ? `${date} · ${pref}` : date,
    startsAt: (time: string) => `Starts ${time}`,
    started: (time: string, item: string) => `Show started · ${time} ${item}`,
    nextShowOn: (when: string) => `Next show ${when}`,
    lastShow: "Last show of the tour",
    now: (item: string) => `Now: ${item}`,
    next: (time: string, item: string) => `Next: ${time} ${item}`,
    tomorrow: "Show tomorrow",
    dDay: (days: number) => `Next show D-${days}`,
    nextShow: "Next show",
    milestones: {
      applyStart: {
        title: "Ticket applications open",
        today: "Ticket applications open today",
      },
      applyEnd: {
        title: "Ticket applications close",
        today: "Ticket applications close today",
      },
      paymentStart: {
        title: "Lottery results",
        today: "Lottery results today",
      },
      paymentEnd: { title: "Payment deadline", today: "Payment due today" },
      goodsStart: {
        title: "Merch sales open",
        today: "Merch sales open today",
      },
      goodsEnd: {
        title: "Merch orders close",
        today: "Merch orders close today",
      },
    },
    more: (count: number) => `+${count} more`,
    until: (at: string) => `until ${at}`,
  },
};
