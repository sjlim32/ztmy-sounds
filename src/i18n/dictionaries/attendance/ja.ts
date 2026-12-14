import type { AttendanceDictionary } from "./ko";

export const attendanceJa: AttendanceDictionary = {
  meta: {
    title: "ライブ参戦記録",
    description:
      "参戦したずとまよのライブにチェックすると、ライブで聴いた曲（成仏）と回数、まだ聴けていない曲（成仏待ち）をまとめます。",
  },
  trailLabel: "参戦記録の位置",
  screens: {
    home: "参戦記録",
    manage: "参戦記録の管理",
    view: "参戦記録を見る",
    make: "画像をつくる",
    makeSquare: "スクエアカード",
    makeReceipt: "レシート",
  },
  stats: {
    label: "参戦記録のまとめ",
    attended: "参戦",
    attendedValue: (count: number) => `${count}回`,
    heardRate: "成仏率",
  },
  home: {
    manageNote: "ライブのチェック・バックアップ・読み込み",
    viewNote: "聴いた曲・成仏待ち・画像をつくる",
    backupBefore: "参戦記録はこのブラウザにだけ保存されます。",
    backupLink: "バックアップ",
    backupAfter: "をおすすめします。",
  },
  view: { manage: "管理", makeImage: "画像をつくる" },
  manage: {
    check: "ライブをチェック",
    changed: "チェックが変わりました・画像をつくり直す →",
    panelLabel: "バックアップ・共有・読み込み",
  },
  notices: {
    inApp: (app: string) =>
      `${app}のアプリ内ブラウザで開いています。ここでチェックした記録は${app}の中にだけ残ります。`,
    openDefault: "標準ブラウザで開く",
    openHint:
      "右上のメニューの「ブラウザで開く」からSafari・Chromeで開くのがおすすめです。",
    undo: "元に戻す",
    inAppNames: {
      kakaotalk: "カカオトーク",
      instagram: "Instagram",
      facebook: "Facebook",
      line: "LINE",
      x: "X",
    },
  },
  picker: {
    title: "ライブをチェック",
    subtitle: (checked: number, heard: number) =>
      `${checked}公演チェック・成仏 ${heard}曲`,
    intro:
      "参戦した公演日をチェックすると、ライブで聴いた曲とまだ聴けていない曲を表示します。",
    storageNote: "チェックはこのブラウザにだけ保存されます。",
    importPrompt: "ほかの端末の記録がありますか？ 読み込む",
    checkedCount: (count: number) => `${count}公演チェック`,
    yearUnits: (count: number) => `公演日 ${count}`,
    done: "完了",
    groupAll: (days: number) => `このツアーをすべて（${days}日）`,
    setlistPending: "セトリ準備中",
    pickNeeded: "日替わり曲の情報募集中",
  },
  result: {
    empty:
      "まだチェックしたライブがありません。参戦した公演日をチェックすると、ライブで聴いた曲（成仏）とまだ聴けていない曲（成仏待ち）をまとめて表示します。",
    emptyCta: "ライブをチェックする",
    heard: "成仏",
    heardNote: "ライブで聴いた曲・多い順",
    unheard: "成仏待ち",
    unheardNote: "まだ聴けていない曲・リリース順",
    tabsLabel: "リストを選ぶ",
    lastLive: "曲ごとの最後のライブ",
    liveTotal: (count: number) => `全ライブ ${count}回`,
    noLive: "ライブ演奏なし",
    heardInLabel: (title: string) => `${title}を聴いたライブ`,
    heardIn: (count: number) => `聴いたライブ ${count}回・新しい順`,
  },
  share: {
    copyFailed: "コピーできませんでした。手動で選択してコピーしてください。",
    shareTitle: "ZUTOMAYO ライブ参戦記録",
    linkCopied: "共有リンクをコピーしました。",
    invalid: "参戦記録のコードでもバックアップファイルでもありません。",
    sources: {
      link: "共有リンク",
      file: "バックアップファイル",
      pasted: "貼り付けたコード",
    },
    replaced: (source: string) => `${source}の記録に置き換えました。`,
    merged: (source: string) => `${source}の記録を自分の記録に追加しました。`,
    importLabel: "参戦記録の読み込み",
    noMatch: (source: string) =>
      `${source}に今のライブ一覧と一致する記録がありません。ページを再読み込みして最新のライブ一覧を取得してから、もう一度お試しください。`,
    received: (days: number) => `受け取った参戦記録 — 公演日 ${days}日。`,
    askMerge: "自分の記録にどう反映しますか？",
    askLoad: "自分の記録として読み込みますか？",
    replace: "この記録に置き換える",
    load: "この記録を読み込む",
    merge: "自分の記録に追加",
    exportTitle: "自分の記録を送る・バックアップ",
    codeLabel: "参戦記録コード",
    codeCopied: "コードをコピーしました。",
    copyCode: "コードをコピー",
    shareLink: "共有リンクを送る",
    saveBackup: "バックアップを保存",
    importTitle: "受け取った記録・ほかの端末の記録を読み込む",
    placeholder: "コード（ZT1…）か共有リンクを貼り付け",
    inputLabel: "コードか共有リンク",
    importButton: "読み込む",
    dropZone:
      "バックアップファイル（.json）をここにドロップ、またはタップして選択",
  },
  image: {
    title: (nickname: string) =>
      `${nickname ? `${nickname}の` : "わたしの"}ZUTOMAYO ライブ参戦記録`,
    attended: "参戦",
    heard: "成仏",
    restFrom: (rank: number, count: number) => `${rank}位から・${count}曲`,
    times: (count: number) => `${count}回`,
    choose: "どの画像をつくりますか？",
    make: "画像をつくる",
    squareNeedsSongs: "セトリがまだないため、スクエアカードはつくれません。",
    viewSite: "サイトで見る →",
    receiptLang: "レシートの言語",
    receiptTheme: "レシートの色",
    receiptThemes: { light: "ライト", dark: "ダーク" },
    nickname: "ニックネーム",
    nicknamePlaceholder: "わたし",
    nicknameReceiptNote: "ニックネームはNAME欄に入ります（空欄なら省略）",
    titlePreview: (title: string) => `タイトル：${title}`,
    making: "画像をつくっています…",
    remake: "つくり直す",
    failed: "画像をつくれませんでした。少し待ってからもう一度お試しください。",
    failedBlocked:
      "ブラウザのフィンガープリント対策の設定により画像をつくれません。アドレスバーからこのサイトのキャンバス利用を許可するか、別のブラウザでお試しください。",
    receiptAlt: "参戦記録のレシート画像",
    squareAlt: "参戦記録の画像",
    saveHintShare:
      "「画像を保存」を押して、開いた画面で「画像を保存」を選ぶと写真アプリに入ります（「ファイルに保存」はファイルアプリへ）。画像の長押しでも保存できます。",
    saveHintNoShare:
      "アプリ内ブラウザなどでは保存できない場合があります。画像を長押しして写真に保存してください。",
    copied: "コピーしました！",
    actions: {
      share: "共有",
      download: "保存",
      copy: "コピー",
      saveImage: "画像を保存",
      saveFile: "ファイルに保存",
    },
    shareText: (url: string) =>
      `わたしのZUTOMAYO ライブ参戦記録 #ずとまよ\n${url}`,
  },
  /** 회차 이름이 없는 공연의 회차(데이터의 "N회차") */
  showNumber: (show: number) => `${show}回目`,
  /** 일요일부터 */
};
