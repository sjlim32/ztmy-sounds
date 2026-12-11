import type { Lang } from "@/i18n/locales";

/**
 * 편곡자·MV 감독(songs.arranger·movie_director)의 한글 표기 → 원어 이름. 일본어·영어
 * 페이지는 원어를 쓴다(두 언어 같은 표기 — 크레딧 원문). 공식 크레딧·앨범 자료로 확인한
 * 이름만 둔다(확인 못 한 이름은 표에 없어 한글 그대로 나온다). 이미 원어인 값(ZTMY,
 * Art Neco, Waboku 등)은 넣지 않는다.
 */
export const PEOPLE_ORIGINAL: Readonly<Record<string, string>> = {
  "100번 구토": "100回嘔吐",
  누유리: "ぬゆり",
  "쿠보타 신고": "久保田真悟",
  "야노 타츠야": "矢野達也",
  "세키구치 아키히로": "関口昌大",
  람시니: "ラムシーニ",
  "나오키 이타이": "板井直樹",
  "데구치 료": "出口遼",
  "쿠로카와 요스케": "黒川陽介",
  "무라야마☆준": "村山☆潤",
  "니시하라 켄이치로": "西原健一郎",
  "니루 카지츠": "煮ル果実",
  "야스다 겐쇼": "安田現象",
};

export function personName(name: string, lang: Lang): string {
  if (lang === "ko") return name;
  return PEOPLE_ORIGINAL[name] ?? name;
}

/** 곡 협업 문구(songs.metadata.collab) 중 한글인 것 → 언어별 문구. */
export const COLLAB_TEXT: Readonly<Record<string, { ja: string; en: string }>> =
  {
    "영화 - 『Character』 타이업": {
      ja: "映画『キャラクター』タイアップ",
      en: "Tie-in for the film “Character”",
    },
  };

export function collabText(text: string, lang: Lang): string {
  if (lang === "ko") return text;
  return COLLAB_TEXT[text]?.[lang] ?? text;
}
