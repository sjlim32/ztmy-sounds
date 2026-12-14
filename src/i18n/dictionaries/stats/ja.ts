import type { StatsDictionary } from "./ko";

const n = (value: number) => value.toLocaleString("ja-JP");

export const statsJa: StatsDictionary = {
  sections: {
    songs: "曲",
    setlists: "セットリスト",
    albums: "アルバム",
    lives: "公演",
    places: "場所",
  },
  times: (count: number) => `${n(count)}回`,
  days: (count: number) => `${n(count)}日`,
  songs: (count: number) => `${count}曲`,
  spots: (count: number) => `${count}か所`,
  groups: (count: number) => `${count}か所`,
  tours: (count: number) => `${count}本`,
  aboutYears: (years: string) => `約${years}年`,
  year: (year: string) => `${year}年`,
  streak: (count: number) => `${count}回連続`,
  position: (percent: number) => `${percent}%地点`,
  pointDelta: (delta: number) => `${delta > 0 ? "+" : ""}${delta}pt`,
  coverage: (played: number, total: number) => `${played}/${total}曲`,
  none: "なし",
  debut: {
    before: (days: string) => `発売${days}前`,
    sameDay: "発売当日",
    after: (days: string) => `${days}後`,
    isBefore: (text: string) => /前$/.test(text),
  },
  trend: {
    songPlays: "年ごとのライブ回数",
    versions: "年ごとの別バージョン",
    albumPlays: "年ごとの収録曲ライブ回数",
    shows: "年ごとの公演日数",
    unit: "回",
  },
  emptyTourNote: (count: number) =>
    ` — 公演日がまだ登録されていないツアー${count}本は除外`,
  emptyTourBreakNote: (count: number) =>
    `(公演日がまだ登録されていないツアー${count}本は、その期間ずっと公演があったものとして扱う)`,
  summary: {
    units: "現地公演日数",
    setlists: "セットリスト判明",
    setlistsNote: (known: number, all: number) => `${n(known)} / ${n(all)}回`,
    songs: "ライブで披露した曲",
    songsNote: (total: number, percent: string) =>
      `リリース曲${total}曲中 ${percent}`,
    overseas: "海外公演日数",
    overseasNote: (countries: number) => `${countries}か国`,
    prefectures: "公演した都道府県",
    prefecturesNote: (total: number, all: boolean) =>
      all ? `全${total}都道府県すべて` : `全${total}都道府県中`,
    notYet: "未訪問",
  },
  missing: {
    title: "セットリストが未判明の公演",
    description: "曲の記録から除外される公演日",
    detail:
      "曲の記録から除外される公演日(新しい順) — その日のセットリストをご存じでしたら情報提供をお願いします",
    columns: ["種類"],
  },
  selectedMissing: {
    title: "日替わり曲の情報が必要な公演",
    description:
      "ツアーのセットリストはあるが、その日の日替わり曲が不明な公演日",
    detail:
      "ツアーのセットリストはあるが、その日の日替わり曲が不明で曲の記録から除外される公演日(新しい順) — 日替わり曲をご存じでしたら情報提供をお願いします",
    columns: ["種類"],
  },
  note: {
    play: (eligible: number, played: number, rate: string) =>
      `リリース後の公演日${eligible}回中${played}回 · 披露率${rate}`,
    neverPlayed: (eligible: number) =>
      `セットリスト判明のリリース後公演日${eligible}回中0回`,
    shift: (
      recent: number,
      recentPlayed: number,
      before: number,
      beforePlayed: number,
    ) =>
      `直近1年の公演日${recent}回中${recentPlayed}回 · それ以前${before}回中${beforePlayed}回`,
    skipped: (days: string, count: number) => `${days} · 間の公演${n(count)}回`,
    last: (live: string) => `最終披露 ${live}`,
    unknownSince: (count: number) => `セットリスト不明の公演${count}回は除外`,
    slot: (
      pool: string,
      total: number,
      share: string,
      base: number,
      baseShare: string,
    ) => `${pool}${total}回中${share} · うち披露した日${base}回中${baseShare}`,
    poolOpening: "1曲目が判明している公演日",
    poolEncore: "アンコールがあった公演日",
    poolOrdered: "曲順が判明している公演日",
    position: (count: number, position: string) =>
      `本編${n(count)}回 · 平均位置${position}(1曲目0% · ラスト100%)`,
    pair: (groups: number, song: string, base: number, share: string) =>
      `ツアー・公演${groups}か所 · 「${song}」を披露した日${base}回中${share}`,
    tours: (eligible: number, on: number) =>
      `リリース後のツアー${eligible}本中${on}本`,
    oneTour: (eligible: number, tour: string, count: number) =>
      `リリース後のツアー${eligible}本中「${tour}」のみ · ${n(count)}回`,
    album: (songs: number, played: number, total: number) =>
      `収録曲${songs}曲中${played}曲をライブで披露 · 合計${n(total)}回`,
    albumRate: (songs: number, rate: string, total: number) =>
      `収録曲${songs}曲の平均披露率${rate} · 合計${n(total)}回`,
    albumYear: (album: string, share: string) => `${album} · その年の${share}`,
    tourShows: (period: string, count: number) => `${period} · ${n(count)}公演`,
    tourNoShows: (period: string) => `${period} · 公演日未登録`,
    variety: (distinct: number, changed: number) =>
      `ツアー全体${distinct}曲中、公演日ごとに変わった曲${changed}曲`,
    korea: (
      korea: number,
      inKorea: number,
      others: number,
      elsewhere: number,
    ) => `韓国${korea}回中${inKorea}回 · その他${others}回中${elsewhere}回`,
  },
  view: {
    all: "すべて",
    sectionGroup: "統計の区分を選ぶ",
    count: (count: number) => `${count}件`,
    feedbackSetlist: "セットリスト情報提供",
    reportSetlist: "セットリストを情報提供",
    feedbackSelected: "日替わり曲の情報提供",
    reportSelected: "日替わり曲を情報提供",
    gapSetlist: "セットリスト不明の公演",
    gapSelected: "日替わり曲の情報が必要",
    gapCount: (label: string, count: number) => `${label} ${count}回`,
    coLeaders: (count: number) => `同率1位 ${count}`,
    empty: "まだ記録がありません。",
    openFull: "全順位を見る",
    openFullLabel: (title: string, count: number) =>
      `${title}の全順位を見る(${count}件)`,
    noRanking: "順位なし",
    trendTitle: (subject: string, label: string) => `1位 ${subject} · ${label}`,
    trendPoint: (year: string, value: number, unit: string) =>
      `${year}年 ${n(value)}${unit}`,
    loadFailed: "全順位を読み込めませんでした。",
    retry: "再試行",
    loading: "読み込み中…",
    rank: "順位",
    name: "名前",
    searchLabel: (title: string) => `${title}の順位から探す`,
    searchPlaceholder: "名前で探す",
    sortGroup: "並び替えの基準",
    found: (count: number) => `${count}件見つかりました`,
    notFound: "見つかりませんでした。",
    ascending: "昇順",
    descending: "降順",
  },
  mine: {
    prompt:
      "参戦した公演にチェックすると、聴いた曲とまだ聴けていない曲がここに表示されます。",
    check: "参戦記録をチェックする",
    title: "わたしの記録",
    edit: "参戦記録を直す",
    loadFailed: "わたしの記録を読み込めませんでした。",
    attended: "参戦した公演日",
    attendedValue: (count: number) => `${count}回`,
    unknownSome: (count: number) =>
      `うち${count}回はセットリストがないか、ツアー共通曲のみです`,
    unknownAll:
      "チェックした公演はまだセットリストがないか、ツアー共通曲のみです",
    heard: "ライブで聴いた曲",
    heardTotal: (total: number) => `/ リリース曲${total}曲`,
    rare: "聴けたレア曲",
    needKnown: "セットリストが判明している公演をチェックすると表示されます。",
    rarePlays: (percent: number | null, count: number) =>
      percent == null ? `全${count}回` : `披露率${percent}%・全${count}回`,
    missed: "まだ聴けていない定番曲",
    missedNone: "よく披露される曲はすべて聴きました。",
    missedRate: (percent: number) => `披露率${percent}%`,
    missedMaybe: (count: number) =>
      `セットリスト不明の${count}回で聴いている可能性もあります`,
  },
  records: {
    "song-most-played": {
      title: "ライブで最も多く披露された曲",
      description: "披露した公演日数",
      detail:
        "セットリストが判明している公演日のうち披露した回数 · 披露率はリリース後のそうした公演日のうち披露した割合",
      columns: ["回数", "披露率", "確認できた初披露", "最終披露"],
    },
    "song-highest-rate": {
      title: "披露率が最も高い曲",
      description:
        "リリース後の公演日のうち披露した割合(公演日が少ない曲は順位を補正)",
      detail:
        "リリース後のセットリスト判明公演日のうち披露した割合 — そうした公演日が少ない曲は順位をやや低めに補正",
      columns: ["披露率", "回数", "確認できた初披露", "最終披露"],
    },
    "song-least-played": {
      title: "ライブで最も披露が少ない曲",
      description: "披露回数が少ない順",
      detail:
        "リリース後にセットリスト判明の公演日がある曲のうち回数が少ない順(同数ならリリース後の公演日が多い曲が先)",
      columns: ["回数", "リリース後の公演日", "披露率", "最終披露"],
    },
    "song-rising": {
      title: "直近1年で急に増えた曲",
      description: "直近1年の披露率が上がった曲",
      detail: (min: number) =>
        `セットリスト判明の最終公演日までの1年(直近1年)の披露率 − それ以前(リリース後)の披露率(どちらも公演日${min}回以上)`,
      columns: ["変化", "直近1年", "それ以前"],
    },
    "song-falling": {
      title: "直近1年で減った曲",
      description: "直近1年の披露率が下がった曲",
      detail: (min: number) =>
        `セットリスト判明の最終公演日までの1年(直近1年)の披露率 − それ以前(リリース後)の披露率(どちらも公演日${min}回以上)`,
      columns: ["変化", "直近1年", "それ以前"],
    },
    "song-comeback": {
      title: "最も長いブランクを経て復活した曲",
      description: "再び披露するまでの日数",
      detail: "曲ごとに、続けて披露した2つの公演日の間が最も長かったとき(日数)",
      columns: ["ブランク", "間の公演", "前回の披露", "復活した公演"],
    },
    "song-comeback-shows": {
      title: "最も多くの公演を挟んで復活した曲",
      description: "再び披露するまでに挟んだ公演",
      detail:
        "曲ごとに、続けて披露した2つの公演日の間にセットリスト判明の公演日が最も多かったとき",
      columns: ["間の公演", "ブランク", "前回の披露", "復活した公演"],
    },
    "song-drought": {
      title: "いま最も長く披露されていない曲",
      description: "最終披露以降の公演",
      detail:
        "最終披露以降、この曲を披露したかが判明している公演日数(一度も披露していない曲は除外)",
      columns: ["経過公演", "経過日数", "最終披露"],
    },
    "song-streak": {
      title: "最も長く連続で披露された曲",
      description: "欠かさず続けて披露した公演日",
      detail: "続く公演日ごとに欠かさず披露した最大回数",
      columns: ["連続", "開始", "終了"],
    },
    "song-fastest-debut": {
      title: "最も早くライブで披露された曲",
      description: "リリース日から初披露まで",
      detail: "リリース日から初披露まで(リリース前に先に披露した曲が先)",
      columns: ["初披露まで", "リリース日", "初披露"],
    },
    "song-slowest-debut": {
      title: "ライブまで最も時間がかかった曲",
      description: "リリース日から初披露まで",
      detail: "リリース日から初披露までが長い順",
      columns: ["初披露まで", "リリース日", "初披露"],
    },
    "song-opener": {
      title: "オープニングの定番曲",
      description: "公演の1曲目で披露した回数",
      detail: (shows: number) =>
        `公演の1曲目で最も多く披露した曲(1曲目が判明している公演日${shows}回基準) · 「披露した日のうち」はその曲を披露した公演日のうち1曲目だった割合`,
      columns: ["1曲目の回数", "全体のうち", "披露した日のうち"],
    },
    "song-encore": {
      title: "アンコールの定番曲",
      description: "アンコールで披露した回数",
      detail: (shows: number) =>
        `アンコールで最も多く披露した曲(アンコールがあった公演日${shows}回基準) · 「披露した日のうち」はアンコールがあった日でその曲を披露した日のうちアンコールで披露した割合`,
      columns: ["アンコール回数", "全体のうち", "披露した日のうち"],
    },
    "song-unreleased": {
      title: "ライブで最も多く披露された未発表曲",
      description: "まだ音源がない曲",
      detail:
        "まだ音源化されていない曲を披露した公演日数(セットリスト判明の公演日基準)",
      columns: ["回数", "確認できた初披露", "最終披露"],
    },
    "setlist-closer": {
      title: "本編ラスト曲",
      description: "アンコール前の本編セットリストの最後の曲",
      detail: (shows: number) =>
        `アンコール前の本編セットリストの最後の曲(曲順が判明している公演日${shows}回 — アンコールがなかった日も) · 「披露した日のうち」はその曲を披露した日のうち本編ラストだった割合`,
      columns: ["ラスト回数", "全体のうち", "披露した日のうち"],
    },
    "setlist-finale": {
      title: "アンコールラスト曲",
      description: "アンコールの最後の曲",
      detail: (shows: number) =>
        `アンコールの最後の曲(アンコールがあった公演日${shows}回) · 「披露した日のうち」はその曲を披露した日のうちアンコールラストだった割合`,
      columns: ["ラスト回数", "全体のうち", "披露した日のうち"],
    },
    "setlist-early": {
      title: "公演の序盤によく披露される曲",
      description: "本編での平均位置が前の曲",
      detail: (min: number) =>
        `本編(アンコール前)での平均位置が前の曲(1曲目0% · ラスト100%、本編で${min}回以上)`,
      columns: ["平均位置", "本編の回数"],
    },
    "setlist-late": {
      title: "公演の終盤によく披露される曲",
      description: "本編での平均位置が後ろの曲",
      detail: (min: number) =>
        `本編(アンコール前)での平均位置が後ろの曲(1曲目0% · ラスト100%、本編で${min}回以上)`,
      columns: ["平均位置", "本編の回数"],
    },
    "setlist-pairs": {
      title: "最もよく続けて披露された2曲",
      description: "複数のツアー・公演にわたって続けて披露された2曲",
      detail:
        "本編・アンコールそれぞれの中で続けて披露したツアー・公演の数(ツアーは1つとして、2か所以上) · 「前の曲を披露した日のうち」は前の曲を披露した公演日のうち続いた割合",
      columns: ["ツアー・公演", "公演日", "前の曲を披露した日のうち"],
    },
    "setlist-versions": {
      title: "別バージョンで最も多く披露された曲",
      description: "short・acousticなどで披露した回数",
      detail:
        "short・acoustic・jazzなど原曲と異なるバージョンで披露した公演日数(セットリストのメモ基準)",
      columns: ["回数", "バージョン"],
    },
    "setlist-covers": {
      title: "最も多く披露されたカバー曲",
      description: "他のアーティストの曲",
      detail: "他のアーティストの曲を披露した公演日数(同じタイトルは1つに)",
      columns: ["回数", "原曲アーティスト", "最終披露"],
    },
    "setlist-tours": {
      title: "最も多くのツアーで披露された曲",
      description: "ツアー1本を1回として",
      detail:
        "セットリスト判明のツアーのうち、その曲を一度でも披露したツアー数(フェス・単独公演を除く) — 割合はリリース後のツアーのうち",
      columns: ["ツアー", "リリース後のツアーのうち", "初めて披露したツアー"],
    },
    "setlist-one-tour": {
      title: "1つのツアーでのみ披露された曲",
      description: "リリース後の複数のツアーのうち1本だけ",
      detail:
        "リリース後のツアーが2本以上あるのに、そのうち1本のツアーでのみ披露した曲(フェス・単独公演を除く) — リリース後のツアーが多い順",
      columns: ["披露したツアー", "そのツアー", "披露回数"],
    },
    "album-most-played": {
      title: "ライブで最も多く披露されたアルバム",
      description: "収録曲のライブ回数の合計",
      detail: "収録曲のライブ回数の合計(セットリスト判明の公演日基準)",
      columns: ["合計", "ライブ披露された収録曲"],
    },
    "album-rate": {
      title: "収録曲が最もよく披露されるアルバム",
      description: "収録曲の平均披露率",
      detail:
        "収録曲ごとに、リリース後のセットリスト判明公演日のうち披露した割合の平均(リリース後の公演日がまだない曲は除外)",
      columns: ["平均披露率", "ライブ披露された収録曲", "合計"],
    },
    "album-by-year": {
      title: "年ごとに最も多く披露されたアルバム",
      description: "その年に収録曲が最も多く披露されたアルバム",
      detail:
        "その年のセットリスト判明公演日に収録曲が最も多く披露されたアルバム(新しい年が先) · 割合はその年のアルバム収録曲ライブ合計のうち(複数のアルバムに収録された曲はアルバムごとに数える)",
      columns: ["アルバム", "割合", "収録曲ライブ"],
    },
    "live-most-songs": {
      title: "最も多くの曲を披露した公演",
      description: "セットリストの曲数",
      detail: "セットリストの曲数(同じ曲は1回、アレンジは原曲として)",
      columns: ["曲数", "種類"],
    },
    "live-most-debuts": {
      title: "ライブ初披露が最も多かった公演",
      description: "その日初めて披露した曲数",
      detail: "その日初めてライブで披露した曲数(未発表曲を含む)",
      columns: ["初披露", "曲"],
    },
    "live-longest-tour": {
      title: "最も長いツアー",
      description: "初公演から最終公演まで",
      detail: "ツアー初日から最終日までの期間(公演回数は予定を含む)",
      columns: ["期間", "公演回数", "日程"],
    },
    "live-busiest-year": {
      title: "公演が最も多かった年",
      description: "その年の公演日数",
      detail: "その年の公演日数",
      columns: ["公演", "種類別"],
    },
    "live-longest-break": {
      title: "最も長かった公演のブランク",
      description: "続く2つの公演日の間",
      detail: "続く2つの公演日の間隔",
      columns: ["ブランク", "前の公演", "次の公演"],
    },
    "live-tour-variety": {
      title: "公演日ごとに曲が最も変わったツアー",
      description: "公演日ごとに変わった曲数",
      detail:
        "ツアーで披露した曲のうち、セットリスト判明の全公演日では披露しなかった曲数(確認できた公演日2回以上)",
      columns: ["変わった曲", "ツアー全体の曲", "確認できた公演日"],
    },
    "live-festival": {
      title: "最も多く出演したフェス",
      description: "同じフェスへの出演回数",
      detail: "年の表記を除いた名前が同じフェスを1つに",
      columns: ["出演", "開催回"],
    },
    "place-korea-songs": {
      title: "韓国公演で特によく披露された曲",
      description: "韓国での披露率 − その他での披露率",
      detail: (min: number) =>
        `リリース後のセットリスト判明の韓国公演日のうち披露した割合 − その他の公演日のうち披露した割合(韓国公演日${min}回以上の曲)`,
      columns: ["差", "韓国", "その他"],
    },
    "place-city": {
      title: "最も多く公演した都市",
      description: "公演日数",
      detail: "公演日基準(オンライン公演を除く)",
      columns: ["公演", "期間"],
    },
    "place-venue": {
      title: "最も多く立った会場",
      description: "公演日数",
      detail: "ホール番号などカッコ内の表記が違っても同じ会場は1つに",
      columns: ["公演", "都市", "期間"],
    },
    "place-overseas": {
      title: "海外公演が最も多かった国",
      description: "日本国外の公演日数",
      detail: (total: number) => `日本国外の公演日(海外公演 計${total}回)`,
      columns: ["公演", "都市", "期間"],
    },
  },
};
