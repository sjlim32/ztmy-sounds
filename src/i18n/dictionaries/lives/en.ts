import { englishOrdinal } from "../song-db/ordinal";
import type { LivesDictionary } from "./ko";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const livesEn: LivesDictionary = {
  online: "Online live",
  visit: (ordinal: number) =>
    ordinal > 0 ? `${englishOrdinal(ordinal)} Korea visit` : "Korea show",
  koreaTag: "Korea",
  canceled: "Canceled",
  canceledShort: "Canceled",
  list: {
    groupBy: "Group by",
    group: { year: "Year", format: "Format" },
    view: "View",
    viewGroup: "View mode",
    card: "Card view",
    list: "List view",
    format: "Format",
    year: "Year",
    all: "All",
    yearGroup: (year: string) => year,
    others: "Other",
    online: "Online",
    exclude: "Exclude",
    count: (count: number) => plural(count, "item", "items"),
    noMatch: "Nothing matches these filters.",
    onlineTag: "Online",
  },
  detail: {
    info: "Show info",
    links: "Links",
    date: "Date",
    venue: "Venue",
    region: "City",
    official: "Official",
    period: "Dates",
    shows: "Shows",
    showCount: (count: number) => plural(count, "show", "shows"),
    iconAlt: (title: string) => `${title} icon`,
    extraAlt: (title: string, index: number) => `${title} image ${index}`,
    posterAlt: (title: string) => `${title} poster`,
    posterZoom: (alt: string) => `Enlarge the ${alt} poster`,
    spotify: "Listen to the setlist on Spotify",
    youtubeMusic: "Listen to the setlist on YouTube Music",
    appleMusic: "Listen to the setlist on Apple Music",
    x: "See the show post on X",
  },
  setlist: {
    common: "Common setlist",
    live: "Setlist",
    tour: "Tour setlist",
    songCount: (count: number) => plural(count, "song", "songs"),
    originalArtist: (artist: string) => `Original by ${artist}`,
    unreleased: "Unreleased",
    medley: "Medley",
    cover: "[Cover]",
    firstReveal: "[Live debut]",
    selected: "Rotating",
    special: "Special arrangement ",
    toGuide: "Open the cheering guide",
    periodPicker: "Choose setlist period",
    periodName: (index: number, count: number) =>
      count === 2
        ? ["First half", "Second half"][index]
        : count === 3
          ? ["Early", "Middle", "Late"][index]
          : `Leg ${index + 1}`,
    comingSoon: "The setlist will be updated soon.",
  },
  diff: {
    added: "Added",
    removed: "Removed",
    moved: "Moved",
    missing: "Missing",
    move: (earlier: string, from: number, later: string, to: number) =>
      `${earlier} #${from} → ${later} #${to}`,
    since: (later: string) => `From ${later}`,
  },
  tour: {
    compare: "Compare setlists",
    compareTitle: "Setlist comparison",
    same: "The setlists are the same.",
    schedule: "Schedule",
    scheduleSoon: "The full schedule will be updated soon.",
    commonShort: "Common",
    perShow: "By show",
    medleyCount: (count: number) =>
      `Medley · ${plural(count, "song", "songs")}`,
    openTime: (time: string) => `Doors ${time}`,
    startTime: (time: string) => `Start ${time}`,
    city: "City",
    venue: "Venue",
    cities: (count: number) => plural(count, "city", "cities"),
  },
};
