import type { ZutopiaDictionary } from "./ko";

export const zutopiaJa: ZutopiaDictionary = {
  entryType: { tour: "ツアー", festival: "フェス", concert: "コンサート" },
  albumTypeShort: { FULL: "フル", MINI: "ミニ", EP: "EP" },
  summary: {
    items: (count: number) => `${count}件`,
    tours: (count: number) => `ツアー ${count}`,
    lives: (count: number) => `ライブ ${count}`,
  },
  hub: {
    archive: "アーカイブ",
    playground: "プレイグラウンド",
    discography: "ディスコグラフィ",
    songCount: (count: number) => `${count}曲`,
    timeline: "活動年表",
    timelineMeta: (from: number, to: number, years: number) =>
      `${from}–${to} · ${years}年間の記録`,
    stats: "統計",
    statsMeta: "ライブで最も多く演奏された曲など（ネタバレ注意！）",
    bluray: "Blu-ray",
    collabo: "コラボ",
    attendance: "ライブ参戦記録",
    attendanceMeta: (count: number) =>
      `全${count}公演のうち何回参戦して、どの曲を聴いた？`,
    quiz: "クイズ",
    quizMeta: (count: number) => `練習 · 本番 · 模擬試験 ${count}回`,
    quizStats: "クイズ統計",
    comingSoon: "準備中",
    newWindow: "（新しいウィンドウで開きます）",
  },
  filter: {
    button: "フィルター",
    reset: "フィルターをリセット",
    group: "フィルター",
    display: "並び替えと表示",
    sort: "並び替え",
    rowLabel: (label: string) => `${label}のフィルター`,
  },
  search: {
    placeholder: "曲・別名・アルバム・ライブ名で検索",
    fieldLabel: "曲・アルバム・ライブを検索",
    clear: "検索語を消去",
    resultsLabel: "曲・アルバム・ライブの検索結果",
    noResults: (query: string) => `「${query}」の検索結果はありません。`,
    resultCount: (query: string, count: number) =>
      `「${query}」の検索結果 ${count}件`,
    songs: "曲",
    albums: "アルバム",
    lives: "ライブ",
    songList: (first: string, rest: number) =>
      rest > 0 ? `「${first}」ほか${rest}曲` : `「${first}」`,
    includedIn: (songs: string) => `${songs}収録`,
    inSetlist: (songs: string) => `${songs}をセットリストで演奏`,
    loadError: "検索データを読み込めませんでした。",
    retry: "もう一度試す",
    hint: "曲を探すと、その曲が収録されたアルバムと演奏されたライブも一緒に表示されます。",
    loading: "読み込み中…",
  },
};
