import type { AttendanceDictionary } from "./ko";

export const attendanceEn: AttendanceDictionary = {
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
    restFrom: (rank: number, count: number) => `From #${rank} · ${count} songs`,
    times: (count: number) => `×${count}`,
    choose: "Which image do you want to make?",
    make: "Make this image",
    squareNeedsSongs: "No setlists yet, so the square card can't be made.",
    viewSite: "View on the site →",
    receiptLang: "Receipt language",
    receiptTheme: "Receipt color",
    receiptThemes: { light: "Light", dark: "Dark" },
    nickname: "Nickname",
    nicknamePlaceholder: "My",
    nicknameReceiptNote:
      "Your nickname goes on the NAME line (left out if empty)",
    titlePreview: (title: string) => `Title: ${title}`,
    making: "Making the image…",
    remake: "Make again",
    failed: "Couldn't make the image. Please try again in a moment.",
    failedBlocked:
      "Your browser's anti-fingerprinting setting is blocking image creation. Allow canvas access for this site from the address bar, or try another browser.",
    receiptAlt: "Live log receipt image",
    squareAlt: "Live log image",
    saveHintShare:
      "Tap “Save image”, then choose “Save Image” in the sheet to add it to Photos (“Save to Files” goes to the Files app). You can also press and hold the image.",
    saveHintNoShare:
      "Saving may not work in in-app browsers. Press and hold the image to save it to Photos.",
    copied: "Copied!",
    actions: {
      share: "Share",
      download: "Save",
      copy: "Copy",
      saveImage: "Save image",
      saveFile: "Save to Files",
    },
    shareText: (url: string) => `My ZUTOMAYO live log #ずとまよ\n${url}`,
  },
  /** 회차 이름이 없는 공연의 회차(데이터의 "N회차") */
  showNumber: (show: number) => `Show ${show}`,
  /** 일요일부터 */
};
