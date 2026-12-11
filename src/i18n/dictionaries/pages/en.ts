import { ARTIST } from "@/data/artist";
import type { PagesDictionary } from "./ko";

export const pagesEn: PagesDictionary = {
  hub: { h1: `ZUTOPIA — ${ARTIST.name.en} archive` },
  songs: {
    title: "Discography · Songs",
    description: `Every released song by ${ARTIST.name.en}.`,
    h1: "ZUTOPIA song list",
  },
  albums: {
    title: "Discography · Albums",
    description: `Every released album by ${ARTIST.name.en}.`,
    h1: "ZUTOPIA album list",
  },
  timeline: {
    title: "Timeline",
    description: `${ARTIST.name.en}'s song releases, album releases and shows on one timeline, spaced by real time.`,
    h1: "Timeline",
  },
  stats: {
    title: "Stats",
    description: `Records from ${ARTIST.name.en} shows — most played songs, longest tours, most visited venues and more, by song, album, show and place.`,
    h1: "Stats",
  },
  quiz: {
    title: "Quiz",
    description: `${ARTIST.name.en} quiz — practice by level, a real test, and mock exams from a Korean fan community.`,
    h1: `${ARTIST.name.en} quiz`,
  },
  lives: {
    label: "Shows",
    description: "Past shows and setlists",
    h1: (label: string) => `ZUTOPIA ${label}`,
    empty: "Nothing here yet.",
    tourDescription: (title: string) =>
      `${ARTIST.name.en} ${title} — tour dates and setlists archive.`,
    liveDescription: (title: string) =>
      `${ARTIST.name.en} ${title} — setlist and show info archive.`,
  },
};
