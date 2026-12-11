import type { SongDbDictionary } from "./ko";
import { englishOrdinal } from "./ordinal";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const songDbEn: SongDbDictionary = {
  direction: { asc: "Ascending", desc: "Descending" },
  directionAria: (label: string) => `Order: ${label} (tap to switch)`,
  yearGroup: (year: string) => year,
  unsorted: "Uncategorized",
  noInfo: "No info",
  others: "Other",
  albumTypeSection: { FULL: "Full albums", MINI: "Mini albums", EP: "EPs" },
  albumOrdinal: (typeShort: string, number: number) =>
    `${englishOrdinal(number)} ${typeShort}`,
  songCount: (count: number) => plural(count, "song", "songs"),
  albumCount: (count: number) => plural(count, "album", "albums"),
  unreleasedBadge: "Unreleased",
  collabBadge: "Collab",
  details: "Details",
  detailsOf: (title: string) => `${title} details`,
  showDetailsOf: (title: string) => `Show details for ${title}`,
  watchMv: "Watch music video",
  toGuide: "Open the cheering guide",
  newWindow: "(new window)",
  songList: {
    groupBy: "Group by",
    sort: {
      album: "Album",
      year: "Release date",
      arranger: "Arranger",
      director: "MV director",
      lastLive: "Last live",
    },
    release: {
      label: "Songs",
      group: "Choose song range",
      all: "All",
      released: "Released",
      unreleased: "Unreleased",
    },
    mv: { label: "MV", only: "With MV only" },
    collab: { label: "Collab", hide: "Hide collabs" },
    view: { label: "View", lastLive: "Last live" },
    noMatch: "No songs match these filters.",
    empty: "No songs yet.",
    toc: "Contents",
    noLive: "No live record",
  },
  songDetail: {
    releaseDate: "Released",
    collab: "Collab",
    arranger: "Arranger",
    mv: "M/V",
    albums: "Albums",
    noAlbums: "Not on any album.",
    viewing: "Viewing",
    liveRecord: "Live record",
    noLiveRecord: "Never played live.",
    totalCount: "Times played",
    times: (count: number) => plural(count, "time", "times"),
    lastLive: "Last played",
    sinceLast: "Since then",
    firstLive: "First played",
    mvLink: "Open the MV link ↗",
    mvTitle: (title: string) => `${title} music video`,
  },
  albumList: {
    groupBy: "Group by",
    sort: { type: "Type", year: "Release date" },
    cover: "Cover",
    covers: { regular: "Regular", "first-press": "First press" },
    empty: "No albums yet.",
  },
  albumDetail: {
    zoom: (alt: string) => `${alt} — enlarge`,
    prev: "Previous image",
    next: "Next image",
    goTo: (alt: string) => `Go to next image: ${alt}`,
    noSongs: "No track info.",
    imageSource: "Image source:",
    booklet: (title: string, index: number) => `${title} booklet ${index}`,
  },
  ago: {
    today: "Today",
    days: (days: number) => `${plural(days, "day", "days")} ago`,
    years: (years: number, months: number) =>
      months
        ? `${years}y ${months}mo ago`
        : `${plural(years, "year", "years")} ago`,
  },
};
