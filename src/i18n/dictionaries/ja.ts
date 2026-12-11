import { ARTIST } from "@/data/artist";
import { pagesJa } from "./pages/ja";
import { zutopiaJa } from "./zutopia/ja";
import { songDbJa } from "./song-db/ja";
import { livesJa } from "./lives/ja";
import { statsJa } from "./stats/ja";
import { timelineJa } from "./timeline/ja";
import { quizJa } from "./quiz/ja";
import { homeJa } from "./home/ja";
import type { Dictionary } from "./index";

/** 日本語 사전 — 키는 ko.ts와 같다. */
export const ja: Dictionary = {
  common: {
    /** 요일 짧은 이름(일요일부터) */
    weekdays: ["日", "月", "火", "水", "木", "金", "土"],
    longDate: (y: number, m: number, d: number) => `${y}年${m}月${d}日`,
    dateRange: (from: string, to: string) => `${from}〜${to}`,
    monthDayWeekday: (m: number, d: number, weekday: string) =>
      `${m}/${d}(${weekday})`,
    monthDay: (m: number, d: number) => `${m}月${d}日`,
    withYear: (y: number, monthDay: string) => `${y}年${monthDay}`,
    withWeekday: (text: string, weekday: string) => `${text} (${weekday})`,
    periodSameYear: (y: number, from: string, to: string) =>
      `${y}年${from}〜${to}`,
    siteName: `${ARTIST.name.jp} FAN PAGE`,
    siteDescription: `${ARTIST.name.jp}（${ARTIST.name.en}）の非公式ファンページです。ライブ参戦記録、楽曲DB、ライブアーカイブなどをまとめています。`,
    zutopiaTitle: "ZUTOPIA",
    zutopiaDescription: "ずとまよファンのためのアーカイブです。",
    home: "トップへ",
    toTop: "トップへ戻る",
    close: "閉じる",
    pages: {
      guide: "応援ガイド",
      slam: "スラムガイド",
      info: "公演情報",
      zutopia: "ZUTOPIA",
      credits: "出典",
    },
    back: {
      zutopia: "ZUTOPIAに戻る",
      lives: "ライブ一覧に戻る",
      guide: "応援ガイドの曲一覧に戻る",
      slam: "スラムガイドの曲一覧に戻る",
      fallback: "前に戻る",
    },
    zutopiaNav: {
      label: "ZUTOPIA",
      songs: "曲",
      albums: "アルバム",
      lives: "ライブ",
      attendance: "参戦",
      timeline: "年表",
      stats: "統計",
      quiz: "クイズ",
    },
    search: { button: "検索", label: "サイト内検索" },
    install: {
      title: "ホーム画面に追加",
      iosBefore: "Safari下部の",
      iosAfter: "共有ボタンから「ホーム画面に追加」を選んでください",
      android: (siteName: string) =>
        `${siteName}をアプリのようにすばやく開けます`,
      add: "追加",
    },
    lang: { label: "言語" },
    footer: {
      unofficial: "非公式ファンページ",
      credits: "出典",
      feedback: "ご意見",
      copyright: `当サイトは非公式ファンページです。特記のない映像・画像の著作権はアーティストに帰属します。© 2026 ${ARTIST.name.jp}`,
      officialLinks: "アーティスト公式リンク",
      /** 공식 계정 구분(OfficialLinks) */
      accounts: { main: "メイン", staff: "スタッフ", mart: "mart" },
    },
    installApp: "アプリをインストール",
    share: { button: "共有", copied: "リンクをコピーしました" },
    image: {
      zoom: "画像を拡大表示",
      prev: "前の画像",
      next: "次の画像",
      zoomIn: "拡大",
      zoomOut: "縮小",
      goTo: (alt: string) => `次の画像へ: ${alt}`,
    },
    backShort: "戻る",
  },
  pages: pagesJa,
  zutopia: zutopiaJa,
  songDb: songDbJa,
  lives: livesJa,
  stats: statsJa,
  timeline: timelineJa,
  quiz: quizJa,
  home: homeJa,
  attendance: {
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
      nickname: "ニックネーム",
      nicknamePlaceholder: "わたし",
      nicknameReceiptNote: "ニックネームはNAME欄に入ります（空欄なら省略）",
      titlePreview: (title: string) => `タイトル：${title}`,
      making: "画像をつくっています…",
      remake: "つくり直す",
      failed:
        "画像をつくれませんでした。少し待ってからもう一度お試しください。",
      receiptAlt: "参戦記録のレシート画像",
      squareAlt: "参戦記録の画像",
      saveHintShare:
        "写真アプリに保存するには、共有 →「画像を保存」を押すか、画像を長押しして保存してください。",
      saveHintNoShare:
        "アプリ内ブラウザなどでは保存できない場合があります。画像を長押しして写真に保存してください。",
      copied: "コピーしました！",
      actions: { share: "共有", download: "保存", copy: "コピー" },
      shareText: (url: string) =>
        `わたしのZUTOMAYO ライブ参戦記録 #ずとまよ\n${url}`,
    },
    /** 회차 이름이 없는 공연의 회차(데이터의 "N회차") */
    showNumber: (show: number) => `${show}回目`,
    /** 일요일부터 */
  },
};
