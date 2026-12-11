import { ARTIST } from "@/data/artist";
import type { PagesDictionary } from "./ko";

export const pagesJa: PagesDictionary = {
  hub: { h1: `ZUTOPIA — ${ARTIST.name.jp} アーカイブ` },
  songs: {
    title: "ディスコグラフィ・曲",
    description: `${ARTIST.name.jp}のリリース楽曲一覧です。`,
    h1: "ZUTOPIA 曲一覧",
  },
  albums: {
    title: "ディスコグラフィ・アルバム",
    description: `${ARTIST.name.jp}のリリースアルバム一覧です。`,
    h1: "ZUTOPIA アルバム一覧",
  },
  timeline: {
    title: "活動年表",
    description:
      "ずとまよの楽曲リリース・アルバムリリース・ライブを、実際の時間の間隔どおりに一本の年表で見られます。",
    h1: "活動年表",
  },
  stats: {
    title: "統計",
    description:
      "ずとまよのライブで最も多く演奏された曲、最も長いツアー、最もよく立った会場など、曲・アルバム・公演・場所ごとの記録をまとめました。",
    h1: "統計",
  },
  quiz: {
    title: "クイズ",
    description:
      "ずとまよクイズ — 難易度別の練習、本番テスト、韓国ファンコミュニティの模擬試験まとめ。",
    h1: "ずとまよクイズ",
  },
  lives: {
    label: "ライブ",
    description: "過去のライブ一覧とセットリスト",
    h1: (label: string) => `ZUTOPIA ${label}一覧`,
    empty: "まだ登録された項目はありません。",
    tourDescription: (title: string) =>
      `${ARTIST.name.jp} ${title} のツアー日程・セットリストのアーカイブ。`,
    liveDescription: (title: string) =>
      `${ARTIST.name.jp} ${title} のセットリスト・公演情報のアーカイブ。`,
  },
};
