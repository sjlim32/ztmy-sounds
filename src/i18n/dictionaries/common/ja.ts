import { ARTIST } from "@/data/artist";
import type { CommonDictionary } from "./ko";

export const commonJa: CommonDictionary = {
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
  home: "ホームへ",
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
  menu: "メニュー",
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
};
