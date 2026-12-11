import type { ZutopiaDictionary } from "./ko";

export const zutopiaEn: ZutopiaDictionary = {
  entryType: { tour: "Tour", festival: "Festival", concert: "Concert" },
  albumTypeShort: { FULL: "Full", MINI: "Mini", EP: "EP" },
  summary: {
    items: (count: number) => `${count} items`,
    tours: (count: number) => `Tours ${count}`,
    lives: (count: number) => `Lives ${count}`,
  },
  hub: {
    archive: "Archive",
    playground: "Playground",
    discography: "Discography",
    songCount: (count: number) => `${count} songs`,
    timeline: "Timeline",
    timelineMeta: (from: number, to: number, years: number) =>
      `${from}–${to} · ${years} years`,
    stats: "Stats",
    statsMeta: "Most-played live songs and more (spoilers!)",
    bluray: "Blu-ray",
    collabo: "Collabs",
    attendance: "My ZUTOMAYO Lives",
    attendanceMeta: (count: number) =>
      `How many of ${count} shows have you been to, and what did you hear?`,
    quiz: "Quiz",
    quizMeta: (count: number) => `Practice · Test · ${count} mock exams`,
    quizStats: "Quiz stats",
    comingSoon: "Coming soon",
    newWindow: "(opens in a new window)",
  },
  filter: {
    button: "Filter",
    reset: "Reset filters",
    group: "Filters",
    display: "Sort and view",
    sort: "Sort",
    rowLabel: (label: string) => `${label} filter`,
  },
  search: {
    placeholder: "Search songs, nicknames, albums, lives",
    fieldLabel: "Search songs, albums and lives",
    clear: "Clear search",
    resultsLabel: "Search results for songs, albums and lives",
    noResults: (query: string) => `No results for “${query}”.`,
    resultCount: (query: string, count: number) =>
      `${count} ${count === 1 ? "result" : "results"} for “${query}”`,
    songs: "Songs",
    albums: "Albums",
    lives: "Lives",
    songList: (first: string, rest: number) =>
      rest > 0 ? `“${first}” and ${rest} more` : `“${first}”`,
    includedIn: (songs: string) => `Includes ${songs}`,
    inSetlist: (songs: string) => `${songs} in the setlist`,
    loadError: "Couldn't load search data.",
    retry: "Try again",
    hint: "Find a song to also see the albums it's on and the lives where it was played.",
    loading: "Loading…",
  },
};
