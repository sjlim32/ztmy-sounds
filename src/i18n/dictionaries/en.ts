import { ARTIST } from "@/data/artist";
import { pagesEn } from "./pages/en";
import { zutopiaEn } from "./zutopia/en";
import { songDbEn } from "./song-db/en";
import { livesEn } from "./lives/en";
import { statsEn } from "./stats/en";
import { timelineEn } from "./timeline/en";
import { quizEn } from "./quiz/en";
import { homeEn } from "./home/en";
import type { Dictionary } from "./index";

/** English 사전 — 키는 ko.ts와 같다. */
const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const en: Dictionary = {
  common: {
    /** 요일 짧은 이름(일요일부터) */
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    longDate: (y: number, m: number, d: number) =>
      `${EN_MONTHS[m - 1]} ${d}, ${y}`,
    dateRange: (from: string, to: string) => `${from} – ${to}`,
    monthDayWeekday: (m: number, d: number, weekday: string) =>
      `${weekday}, ${EN_MONTHS[m - 1]} ${d}`,
    monthDay: (m: number, d: number) => `${EN_MONTHS[m - 1]} ${d}`,
    withYear: (y: number, monthDay: string) => `${monthDay}, ${y}`,
    withWeekday: (text: string, weekday: string) => `${weekday}, ${text}`,
    periodSameYear: (y: number, from: string, to: string) =>
      `${from} – ${to}, ${y}`,
    siteName: `${ARTIST.name.en} FAN PAGE`,
    siteDescription: `An unofficial fan page for ${ARTIST.name.en} (${ARTIST.name.jp}): live attendance log, song database, live archive and more.`,
    zutopiaTitle: "ZUTOPIA",
    zutopiaDescription: "An archive for ZUTOMAYO fans.",
    home: "Home",
    toTop: "Back to top",
    close: "Close",
    pages: {
      guide: "Cheer Guide",
      slam: "Slam Guide",
      info: "Live Info",
      zutopia: "ZUTOPIA",
      credits: "Credits",
    },
    back: {
      zutopia: "Back to ZUTOPIA",
      lives: "Back to lives",
      guide: "Back to cheer guide songs",
      slam: "Back to slam guide songs",
      fallback: "Back",
    },
    zutopiaNav: {
      label: "ZUTOPIA",
      songs: "Songs",
      albums: "Albums",
      lives: "Lives",
      attendance: "My Lives",
      timeline: "Timeline",
      stats: "Stats",
      quiz: "Quiz",
    },
    search: { button: "Search", label: "Search the site" },
    install: {
      title: "Add to Home Screen",
      iosBefore: "Tap the",
      iosAfter:
        "share button at the bottom of Safari, then “Add to Home Screen”",
      android: (siteName: string) => `Open ${siteName} quickly, like an app`,
      add: "Add",
    },
    lang: { label: "Language" },
    footer: {
      unofficial: "Unofficial fan page",
      credits: "Credits",
      feedback: "Feedback",
      copyright: `This is an unofficial fan page. Unless otherwise noted, the copyright of all videos and images belongs to the original artist. © 2026 ${ARTIST.name.jp}`,
      officialLinks: "Official artist links",
      /** 공식 계정 구분(OfficialLinks) */
      accounts: { main: "main", staff: "staff", mart: "mart" },
    },
    installApp: "Install app",
    share: { button: "Share", copied: "Link copied" },
    image: {
      zoom: "View image larger",
      prev: "Previous image",
      next: "Next image",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      goTo: (alt: string) => `Go to next image: ${alt}`,
    },
    backShort: "Back",
  },
  pages: pagesEn,
  zutopia: zutopiaEn,
  songDb: songDbEn,
  lives: livesEn,
  stats: statsEn,
  timeline: timelineEn,
  quiz: quizEn,
  home: homeEn,
  attendance: {
    meta: {
      title: "My ZUTOMAYO Lives",
      description:
        "Check the ZUTOMAYO shows you went to and see every song you heard live, how many times, and the ones still waiting.",
    },
    trailLabel: "My lives location",
    screens: {
      home: "My Lives",
      manage: "Manage my lives",
      view: "View my lives",
      make: "Make an image",
      makeSquare: "Square card",
      makeReceipt: "Receipt",
    },
    stats: {
      label: "My lives summary",
      attended: "lives",
      attendedValue: (count: number) => `${count}`,
      heardRate: "heard",
    },
    home: {
      manageNote: "Check shows · back up · import",
      viewNote: "Songs heard · not yet heard · make an image",
      backupBefore: "Your log is saved only in this browser. ",
      backupLink: "Back it up",
      backupAfter: " now and then.",
    },
    view: { manage: "Manage", makeImage: "Make an image" },
    manage: {
      check: "Check shows",
      changed: "Your checks changed · make the image again →",
      panelLabel: "Back up · share · import",
    },
    notices: {
      inApp: (app: string) =>
        `This page is open inside ${app}. Checks you make here stay only inside ${app}.`,
      openDefault: "Open in your browser",
      openHint:
        "Use “Open in browser” in the top-right menu to open it in Safari or Chrome.",
      undo: "Undo",
      inAppNames: {
        kakaotalk: "KakaoTalk",
        instagram: "Instagram",
        facebook: "Facebook",
        line: "LINE",
        x: "X",
      },
    },
    picker: {
      title: "Check shows",
      subtitle: (checked: number, heard: number) =>
        `${checked} checked · ${heard} songs heard`,
      intro:
        "Check the show dates you went to and see the songs you heard live and the ones you haven't yet.",
      storageNote: "Checks are saved only in this browser.",
      importPrompt: "Have a log on another device? Import it",
      checkedCount: (count: number) => `${count} checked`,
      yearUnits: (count: number) => `${count} dates`,
      done: "Done",
      groupAll: (days: number) => `All of this tour (${days} days)`,
      setlistPending: "Setlist coming soon",
      pickNeeded: "Rotating song unknown",
    },
    result: {
      empty:
        "No shows checked yet. Check the show dates you went to and we'll gather the songs you heard live and the ones you're still waiting for.",
      emptyCta: "Check shows",
      heard: "Heard live",
      heardNote: "Songs heard live · most heard first",
      unheard: "Not yet heard",
      unheardNote: "Songs not heard yet · by release date",
      tabsLabel: "Choose a list",
      lastLive: "Last live per song",
      liveTotal: (count: number) => `${count} live plays in total`,
      noLive: "Never played live",
      heardInLabel: (title: string) => `Shows where you heard ${title}`,
      heardIn: (count: number) => `Heard ${count} times · newest first`,
    },
    share: {
      copyFailed: "Couldn't copy. Please select it and copy it yourself.",
      shareTitle: "My ZUTOMAYO live log",
      linkCopied: "Share link copied.",
      invalid: "That isn't a live log code or a backup file.",
      sources: {
        link: "share link",
        file: "backup file",
        pasted: "pasted code",
      },
      replaced: (source: string) => `Replaced your log with the ${source}.`,
      merged: (source: string) => `Added the ${source} to your log.`,
      importLabel: "Import a live log",
      noMatch: (source: string) =>
        `Nothing in the ${source} matches the current show list. Reload the page to get the latest shows, then try again.`,
      received: (days: number) => `Received a live log — ${days} show dates.`,
      askMerge: "How should it go into your log?",
      askLoad: "Import it as your log?",
      replace: "Replace with this log",
      load: "Import this log",
      merge: "Add to my log",
      exportTitle: "Send or back up my log",
      codeLabel: "Live log code",
      codeCopied: "Code copied.",
      copyCode: "Copy code",
      shareLink: "Send share link",
      saveBackup: "Save backup file",
      importTitle: "Import a received log or one from another device",
      placeholder: "Paste a code (ZT1…) or share link",
      inputLabel: "Code or share link",
      importButton: "Import",
      dropZone: "Drop a backup file (.json) here, or tap to choose one",
    },
    image: {
      title: (nickname: string) =>
        `${nickname ? `${nickname}'s` : "My"} ZUTOMAYO live log`,
      attended: "lives",
      heard: "heard",
      restFrom: (rank: number, count: number) =>
        `From #${rank} · ${count} songs`,
      times: (count: number) => `×${count}`,
      choose: "Which image do you want to make?",
      make: "Make this image",
      squareNeedsSongs: "No setlists yet, so the square card can't be made.",
      viewSite: "View on the site →",
      receiptLang: "Receipt language",
      nickname: "Nickname",
      nicknamePlaceholder: "My",
      nicknameReceiptNote:
        "Your nickname goes on the NAME line (left out if empty)",
      titlePreview: (title: string) => `Title: ${title}`,
      making: "Making the image…",
      remake: "Make again",
      failed: "Couldn't make the image. Please try again in a moment.",
      receiptAlt: "Live log receipt image",
      squareAlt: "Live log image",
      saveHintShare:
        "To save it to Photos, tap Share → “Save Image”, or press and hold the image.",
      saveHintNoShare:
        "Saving may not work in in-app browsers. Press and hold the image to save it to Photos.",
      copied: "Copied!",
      actions: { share: "Share", download: "Save", copy: "Copy" },
      shareText: (url: string) => `My ZUTOMAYO live log #ずとまよ\n${url}`,
    },
    /** 회차 이름이 없는 공연의 회차(데이터의 "N회차") */
    showNumber: (show: number) => `Show ${show}`,
    /** 일요일부터 */
  },
};
