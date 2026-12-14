import type { StatsDictionary } from "./ko";

const n = (value: number) => value.toLocaleString("en-US");
const plural = (count: number, one: string, many: string) =>
  `${n(count)} ${count === 1 ? one : many}`;

export const statsEn: StatsDictionary = {
  sections: {
    songs: "Songs",
    setlists: "Setlists",
    albums: "Albums",
    lives: "Shows",
    places: "Places",
  },
  times: (count: number) => plural(count, "time", "times"),
  days: (count: number) => plural(count, "day", "days"),
  songs: (count: number) => plural(count, "song", "songs"),
  spots: (count: number) => `${count}`,
  groups: (count: number) => `${count}`,
  tours: (count: number) => plural(count, "tour", "tours"),
  aboutYears: (years: string) => `about ${years} years`,
  year: (year: string) => year,
  streak: (count: number) => `${count} in a row`,
  position: (percent: number) => `${percent}% mark`,
  pointDelta: (delta: number) => `${delta > 0 ? "+" : ""}${delta}pp`,
  coverage: (played: number, total: number) => `${played}/${total} songs`,
  none: "None",
  debut: {
    before: (days: string) => `${days} before release`,
    sameDay: "Release day",
    after: (days: string) => `${days} after`,
    isBefore: (text: string) => /before release$/.test(text),
  },
  trend: {
    songPlays: "Live plays per year",
    versions: "Other versions per year",
    albumPlays: "Track plays per year",
    shows: "Show dates per year",
    unit: "×",
  },
  emptyTourNote: (count: number) =>
    ` — leaves out ${plural(count, "tour", "tours")} with no show dates registered yet`,
  emptyTourBreakNote: (count: number) =>
    ` (${plural(count, "tour", "tours")} with no show dates registered yet count as busy for their whole run)`,
  summary: {
    units: "In-person show dates",
    setlists: "Setlists known",
    setlistsNote: (known: number, all: number) =>
      `${n(known)} / ${plural(all, "show", "shows")}`,
    songs: "Songs played live",
    songsNote: (total: number, percent: string) =>
      `${percent} of ${plural(total, "released song", "released songs")}`,
    overseas: "Overseas show dates",
    overseasNote: (countries: number) =>
      plural(countries, "country", "countries"),
    prefectures: "Japanese prefectures played",
    prefecturesNote: (total: number, all: boolean) =>
      all ? `All ${total}` : `out of ${total}`,
    notYet: "Not yet",
  },
  missing: {
    title: "Shows with unknown setlists",
    description: "Show dates left out of song records",
    detail:
      "Show dates left out of song records (newest first) — if you know the setlist, please let us know",
    columns: ["Type"],
  },
  selectedMissing: {
    title: "Shows missing rotating songs",
    description:
      "Show dates with a tour setlist but unknown rotating songs that day",
    detail:
      "Show dates with a tour setlist but unknown rotating songs that day, left out of song records (newest first) — if you know them, please let us know",
    columns: ["Type"],
  },
  note: {
    play: (eligible: number, played: number, rate: string) =>
      `${played} of ${plural(eligible, "show", "shows")} since release · ${rate} play rate`,
    neverPlayed: (eligible: number) =>
      `0 of ${plural(eligible, "known show", "known shows")} since release`,
    shift: (
      recent: number,
      recentPlayed: number,
      before: number,
      beforePlayed: number,
    ) =>
      `Last year: ${recentPlayed} of ${plural(recent, "show", "shows")} · before: ${beforePlayed} of ${before}`,
    skipped: (days: string, count: number) =>
      `${days} · ${plural(count, "show", "shows")} skipped`,
    last: (live: string) => `Last: ${live}`,
    unknownSince: (count: number) =>
      `${plural(count, "show", "shows")} with unknown setlists left out`,
    slot: (
      pool: string,
      total: number,
      share: string,
      base: number,
      baseShare: string,
    ) =>
      `${share} of ${n(total)} ${pool} · ${baseShare} of the ${plural(base, "show", "shows")} it was played`,
    poolOpening: "shows with a known opener",
    poolEncore: "shows with an encore",
    poolOrdered: "shows with a known song order",
    position: (count: number, position: string) =>
      `${plural(count, "main-set play", "main-set plays")} · average position ${position} (opener 0% · closer 100%)`,
    pair: (groups: number, song: string, base: number, share: string) =>
      `${n(groups)} tours/shows · ${share} of the ${plural(base, "show", "shows")} with “${song}”`,
    tours: (eligible: number, on: number) =>
      `${on} of ${plural(eligible, "tour", "tours")} since release`,
    oneTour: (eligible: number, tour: string, count: number) =>
      `Only on ${tour} of ${plural(eligible, "tour", "tours")} since release · ${plural(count, "time", "times")}`,
    album: (songs: number, played: number, total: number) =>
      `${played} of ${plural(songs, "track", "tracks")} played live · ${plural(total, "play", "plays")} in total`,
    albumRate: (songs: number, rate: string, total: number) =>
      `${rate} average play rate across ${plural(songs, "track", "tracks")} · ${plural(total, "play", "plays")} in total`,
    albumYear: (album: string, share: string) =>
      `${album} · ${share} that year`,
    tourShows: (period: string, count: number) =>
      `${period} · ${plural(count, "show", "shows")}`,
    tourNoShows: (period: string) => `${period} · no show dates registered`,
    variety: (distinct: number, changed: number) =>
      `${changed} of ${plural(distinct, "tour song", "tour songs")} changed between shows`,
    korea: (
      korea: number,
      inKorea: number,
      others: number,
      elsewhere: number,
    ) => `Korea: ${inKorea} of ${korea} · elsewhere: ${elsewhere} of ${others}`,
  },
  view: {
    all: "All",
    sectionGroup: "Choose a stats section",
    count: (count: number) => `${count}`,
    feedbackSetlist: "Setlist report",
    reportSetlist: "Report a setlist",
    feedbackSelected: "Rotating song report",
    reportSelected: "Report rotating songs",
    gapSetlist: "Shows with unknown setlists",
    gapSelected: "Shows missing rotating songs",
    gapCount: (label: string, count: number) => `${label}: ${count}`,
    coLeaders: (count: number) => `${count}-way tie for 1st`,
    empty: "No records yet.",
    openFull: "Full ranking",
    openFullLabel: (title: string, count: number) =>
      `Full ranking for ${title} (${count})`,
    noRanking: "No ranking",
    trendTitle: (subject: string, label: string) => `#1 ${subject} · ${label}`,
    trendPoint: (year: string, value: number, unit: string) =>
      `${year}: ${n(value)}${unit}`,
    loadFailed: "Couldn't load the full ranking.",
    retry: "Try again",
    loading: "Loading…",
    rank: "Rank",
    name: "Name",
    searchLabel: (title: string) => `Search the ${title} ranking`,
    searchPlaceholder: "Search by name",
    sortGroup: "Sort by",
    found: (count: number) => plural(count, "match", "matches"),
    notFound: "No matching names.",
    ascending: "Ascending",
    descending: "Descending",
  },
  mine: {
    prompt:
      "Check the shows you went to, and the songs you heard and haven't heard yet show up here.",
    check: "Check my shows",
    title: "My stats",
    edit: "Edit my lives",
    loadFailed: "Couldn't load your stats.",
    attended: "Show dates attended",
    attendedValue: (count: number) => `${count}`,
    unknownSome: (count: number) =>
      `${plural(count, "show has", "shows have")} no setlist or only the tour's common songs`,
    unknownAll:
      "The shows you checked have no setlist yet or only the tour's common songs",
    heard: "Songs heard live",
    heardTotal: (total: number) =>
      `/ ${plural(total, "released song", "released songs")}`,
    rare: "Rare songs you heard",
    needKnown: "Check a show with a known setlist to see this.",
    rarePlays: (percent: number | null, count: number) =>
      percent == null
        ? plural(count, "play", "plays")
        : `${percent}% · ${plural(count, "play", "plays")}`,
    missed: "Popular songs you haven't heard",
    missedNone: "You've heard all the songs they play often.",
    missedRate: (percent: number) => `${percent}% play rate`,
    missedMaybe: (count: number) =>
      `You may have heard them at the ${plural(count, "show", "shows")} with unknown setlists`,
  },
  records: {
    "song-most-played": {
      title: "Most played live",
      description: "Show dates where it was played",
      detail:
        "Times played at shows with a known setlist · play rate is the share of such shows since release",
      columns: ["Plays", "Play rate", "First known live", "Last live"],
    },
    "song-highest-rate": {
      title: "Highest play rate",
      description:
        "Share of shows since release (adjusted for songs with few shows)",
      detail:
        "Share of shows with a known setlist since release — songs with few such shows rank slightly lower",
      columns: ["Play rate", "Plays", "First known live", "Last live"],
    },
    "song-least-played": {
      title: "Least played live",
      description: "Fewest plays first",
      detail:
        "Songs with known-setlist shows since release, fewest plays first (on ties, more shows since release first)",
      columns: ["Plays", "Shows since release", "Play rate", "Last live"],
    },
    "song-rising": {
      title: "On the rise this past year",
      description: "Play rate went up in the last year",
      detail: (min: number) =>
        `Play rate in the year up to the last known-setlist show minus the earlier rate since release (at least ${min} shows in each)`,
      columns: ["Change", "Last year", "Before"],
    },
    "song-falling": {
      title: "Fading this past year",
      description: "Play rate went down in the last year",
      detail: (min: number) =>
        `Play rate in the year up to the last known-setlist show minus the earlier rate since release (at least ${min} shows in each)`,
      columns: ["Change", "Last year", "Before"],
    },
    "song-comeback": {
      title: "Longest gap before a comeback",
      description: "Days until it was played again",
      detail:
        "For each song, the longest time between two consecutive shows where it was played (in days)",
      columns: ["Gap", "Shows skipped", "Previous live", "Comeback show"],
    },
    "song-comeback-shows": {
      title: "Most shows skipped before a comeback",
      description: "Shows skipped until it was played again",
      detail:
        "For each song, the most known-setlist shows between two consecutive shows where it was played",
      columns: ["Shows skipped", "Gap", "Previous live", "Comeback show"],
    },
    "song-drought": {
      title: "Longest unplayed right now",
      description: "Shows since its last live",
      detail:
        "Shows since its last live where we know whether it was played (songs never played are left out)",
      columns: ["Shows since", "Days since", "Last live"],
    },
    "song-streak": {
      title: "Longest streak",
      description: "Consecutive shows without a miss",
      detail: "Most consecutive shows where it was played every time",
      columns: ["Streak", "From", "To"],
    },
    "song-fastest-debut": {
      title: "Fastest to the stage",
      description: "From release to first live",
      detail: "From release to first live (songs played before release first)",
      columns: ["To first live", "Release", "First live"],
    },
    "song-slowest-debut": {
      title: "Slowest to the stage",
      description: "From release to first live",
      detail: "Longest time from release to first live",
      columns: ["To first live", "Release", "First live"],
    },
    "song-opener": {
      title: "Go-to openers",
      description: "Times played as the first song",
      detail: (shows: number) =>
        `Most played as the first song (out of ${shows} shows with a known opener) · "Of its shows" is the share of shows where it was played that it opened`,
      columns: ["Openers", "Of all", "Of its shows"],
    },
    "song-encore": {
      title: "Go-to encores",
      description: "Times played in the encore",
      detail: (shows: number) =>
        `Most played in the encore (out of ${shows} shows with an encore) · "Of its shows" is the share of its shows with an encore where it was in the encore`,
      columns: ["Encores", "Of all", "Of its shows"],
    },
    "song-unreleased": {
      title: "Most played unreleased songs",
      description: "Songs not released yet",
      detail:
        "Show dates where a song not yet released was played (shows with a known setlist)",
      columns: ["Plays", "First known live", "Last live"],
    },
    "setlist-closer": {
      title: "Main-set closers",
      description: "Last song of the main set before the encore",
      detail: (shows: number) =>
        `Last song of the main set before the encore (${shows} shows with a known song order — including shows without an encore) · "Of its shows" is the share of its shows where it closed the main set`,
      columns: ["Closers", "Of all", "Of its shows"],
    },
    "setlist-finale": {
      title: "Encore closers",
      description: "Last song of the encore",
      detail: (shows: number) =>
        `Last song of the encore (${shows} shows with an encore) · "Of its shows" is the share of its shows where it closed the encore`,
      columns: ["Closers", "Of all", "Of its shows"],
    },
    "setlist-early": {
      title: "Usually early in the show",
      description: "Earliest average position in the main set",
      detail: (min: number) =>
        `Songs with the earliest average position in the main set before the encore (opener 0% · closer 100%, at least ${min} main-set plays)`,
      columns: ["Avg position", "Main-set plays"],
    },
    "setlist-late": {
      title: "Usually late in the show",
      description: "Latest average position in the main set",
      detail: (min: number) =>
        `Songs with the latest average position in the main set before the encore (opener 0% · closer 100%, at least ${min} main-set plays)`,
      columns: ["Avg position", "Main-set plays"],
    },
    "setlist-pairs": {
      title: "Most frequent back-to-back pairs",
      description: "Two songs played back to back across tours and shows",
      detail:
        'Tours and shows where the two were played back to back within the main set or the encore (a tour counts once, at least 2) · "Of first song\'s shows" is the share of shows with the first song where the pair followed',
      columns: ["Tours/shows", "Shows", "Of first song's shows"],
    },
    "setlist-versions": {
      title: "Most played in other versions",
      description: "Times played as short, acoustic and more",
      detail:
        "Show dates where it was played in a different version such as short, acoustic or jazz (from setlist notes)",
      columns: ["Plays", "Versions"],
    },
    "setlist-covers": {
      title: "Most played covers",
      description: "Songs by other artists",
      detail:
        "Show dates where a song by another artist was played (the same title counts once)",
      columns: ["Plays", "Original artist", "Last live"],
    },
    "setlist-tours": {
      title: "On the most tours",
      description: "Each tour counts once",
      detail:
        "Tours with a known setlist where the song was played at least once (excluding festivals and one-off shows) — the ratio is out of tours since release",
      columns: ["Tours", "Of tours since release", "First tour"],
    },
    "setlist-one-tour": {
      title: "Played on only one tour",
      description: "Just one of several tours since release",
      detail:
        "Songs played on only one tour despite two or more tours since release (excluding festivals and one-off shows) — most tours since release first",
      columns: ["Tours", "That tour", "Plays"],
    },
    "album-most-played": {
      title: "Most played albums",
      description: "Total live plays of its tracks",
      detail: "Total live plays of its tracks (shows with a known setlist)",
      columns: ["Total", "Tracks played live"],
    },
    "album-rate": {
      title: "Albums with the most-played tracks",
      description: "Average play rate of its tracks",
      detail:
        "Average of each track's play rate at known-setlist shows since release (tracks with no shows since release yet are left out)",
      columns: ["Avg play rate", "Tracks played live", "Total"],
    },
    "album-by-year": {
      title: "Most played album each year",
      description: "The album with the most track plays that year",
      detail:
        "The album whose tracks were played most at known-setlist shows that year (newest first) · share is of all album-track plays that year (songs on several albums count for each)",
      columns: ["Album", "Share", "Track plays"],
    },
    "live-most-songs": {
      title: "Shows with the most songs",
      description: "Songs in the setlist",
      detail:
        "Songs in the setlist (each song once, arrangements count as the original)",
      columns: ["Songs", "Type"],
    },
    "live-most-debuts": {
      title: "Shows with the most live debuts",
      description: "Songs played live for the first time",
      detail:
        "Songs played live for the first time that day (including unreleased songs)",
      columns: ["Debuts", "Songs"],
    },
    "live-longest-tour": {
      title: "Longest tours",
      description: "From the first show to the last",
      detail:
        "From the first to the last day of the tour (show count includes upcoming shows)",
      columns: ["Length", "Shows", "Dates"],
    },
    "live-busiest-year": {
      title: "Busiest years",
      description: "Show dates that year",
      detail: "Show dates that year",
      columns: ["Shows", "By type"],
    },
    "live-longest-break": {
      title: "Longest breaks between shows",
      description: "Between two consecutive show dates",
      detail: "Time between two consecutive show dates",
      columns: ["Break", "Previous show", "Next show"],
    },
    "live-tour-variety": {
      title: "Tours with the most setlist changes",
      description: "Songs that changed between shows",
      detail:
        "Songs played on the tour but not at every show with a known setlist (at least 2 known shows)",
      columns: ["Changed songs", "Tour songs", "Known shows"],
    },
    "live-festival": {
      title: "Most played festivals",
      description: "Appearances at the same festival",
      detail:
        "Festivals with the same name once the year is removed count as one",
      columns: ["Appearances", "Editions"],
    },
    "place-korea-songs": {
      title: "Played especially often in Korea",
      description: "Korea play rate − play rate elsewhere",
      detail: (min: number) =>
        `Play rate at known-setlist shows in Korea since release minus the rate elsewhere (songs with at least ${min} shows in Korea)`,
      columns: ["Difference", "Korea", "Elsewhere"],
    },
    "place-city": {
      title: "Most played cities",
      description: "Show dates",
      detail: "By show date (excluding online shows)",
      columns: ["Shows", "Years"],
    },
    "place-venue": {
      title: "Most played venues",
      description: "Show dates",
      detail:
        "The same venue counts once even when hall numbers in parentheses differ",
      columns: ["Shows", "City", "Years"],
    },
    "place-overseas": {
      title: "Countries with the most overseas shows",
      description: "Show dates outside Japan",
      detail: (total: number) =>
        `Show dates outside Japan (${total} overseas in total)`,
      columns: ["Shows", "Cities", "Years"],
    },
  },
};
