import type { Lang } from "@/i18n/locales";
import { PREFECTURES } from "@/features/zutopia/stats/prefectures";

export interface TourPerformanceItem {
  /** "YYYY-MM-DD" — 표시용 "1/15(금)"은 formatMonthDayWithWeekday로 언어별로 만든다. */
  date: string;
  /** "HH:mm" */
  time: string;
  /** 한국어 표기 */
  venue: string;
  /** 한국어 표기(현 이름, "현" 없이) */
  pref: string;
  /** 공식 투어 페이지(zutomayo.net/apicula/) 표기 그대로 — 일본어·영어 페이지에서 쓴다. */
  venueOriginal: string;
  /** 도도부현 표(PREFECTURES)의 ja 값(県·府·都 없이) — 영어 이름도 그 표에서 찾는다. */
  prefOriginal: string;
}

/** 공연장·현 이름을 가진 공연 한 줄(투어 공연표·공연 안내 일정). */
export interface PerformancePlaceSource {
  venue?: string;
  pref?: string;
  venueOriginal?: string;
  prefOriginal?: string;
}

/**
 * 언어별 공연장·현 이름 — 한국어는 한국어 표기, 일본어는 원어, 영어는 공연장 원어(ZUTOPIA
 * 공연장과 같은 규칙) + 현 로마자. 원어가 없는 줄은 한국어 표기 그대로.
 */
export function performancePlace(
  show: PerformancePlaceSource,
  lang: Lang,
): { venue?: string; pref?: string } {
  if (lang === "ko") return { venue: show.venue, pref: show.pref };
  const prefOriginal = show.prefOriginal;
  const pref =
    lang === "en" && prefOriginal
      ? (PREFECTURES.find((item) => item.ja === prefOriginal)?.en ??
        prefOriginal)
      : (prefOriginal ?? show.pref);
  return { venue: show.venueOriginal ?? show.venue, pref };
}

export const APIKURA_PERFORMANCES: TourPerformanceItem[] = [
  // 1월
  {
    date: "2027-01-15",
    time: "18:00",
    venue: "히로시마 문화학원 HBG 홀",
    pref: "히로시마",
    venueOriginal: "広島文化学園HBGホール",
    prefOriginal: "広島",
  },
  {
    date: "2027-01-18",
    time: "18:30",
    venue: "이치카와시 문화회관 대홀",
    pref: "치바",
    venueOriginal: "市川市文化会館 大ホール",
    prefOriginal: "千葉",
  },
  {
    date: "2027-01-19",
    time: "18:30",
    venue: "이치카와시 문화회관 대홀",
    pref: "치바",
    venueOriginal: "市川市文化会館 大ホール",
    prefOriginal: "千葉",
  },
  {
    date: "2027-01-21",
    time: "19:00",
    venue: "J:COM 홀 하치오지",
    pref: "도쿄",
    venueOriginal: "J:COMホール八王子",
    prefOriginal: "東京",
  },
  {
    date: "2027-01-26",
    time: "19:00",
    venue: "SGC 홀 아리아케",
    pref: "도쿄",
    venueOriginal: "SGCホール有明",
    prefOriginal: "東京",
  },
  {
    date: "2027-01-27",
    time: "19:00",
    venue: "SGC 홀 아리아케",
    pref: "도쿄",
    venueOriginal: "SGCホール有明",
    prefOriginal: "東京",
  },
  // 2월
  {
    date: "2027-02-06",
    time: "18:00",
    venue: "후지시 문화회관 로제 시어터",
    pref: "시즈오카",
    venueOriginal: "富士市文化会館ロゼシアター",
    prefOriginal: "静岡",
  },
  {
    date: "2027-02-15",
    time: "19:00",
    venue: "고베 국제회관 코쿠사이홀",
    pref: "효고",
    venueOriginal: "神戸国際会館こくさいホール",
    prefOriginal: "兵庫",
  },
  {
    date: "2027-02-16",
    time: "19:00",
    venue: "고베 국제회관 코쿠사이홀",
    pref: "효고",
    venueOriginal: "神戸国際会館こくさいホール",
    prefOriginal: "兵庫",
  },
  {
    date: "2027-02-21",
    time: "18:00",
    venue: "iichiko 그란시어터",
    pref: "오이타",
    venueOriginal: "iichikoグランシアタ",
    prefOriginal: "大分",
  },
  {
    date: "2027-02-23",
    time: "19:00",
    venue: "구마모토성 홀 메인 홀",
    pref: "구마모토",
    venueOriginal: "熊本城ホール メインホール",
    prefOriginal: "熊本",
  },
  {
    date: "2027-02-27",
    time: "18:00",
    venue: "이와키 예술문화교류관 아리오스 알파인 대홀",
    pref: "후쿠시마",
    venueOriginal: "いわき芸術文化交流館アリオス アルパイン大ホール",
    prefOriginal: "福島",
  },
  // 3월
  {
    date: "2027-03-04",
    time: "19:00",
    venue: "도쿄 가든 시어터",
    pref: "도쿄",
    venueOriginal: "東京ガーデンシアター",
    prefOriginal: "東京",
  },
  {
    date: "2027-03-05",
    time: "19:00",
    venue: "도쿄 가든 시어터",
    pref: "도쿄",
    venueOriginal: "東京ガーデンシアター",
    prefOriginal: "東京",
  },
  {
    date: "2027-03-13",
    time: "18:00",
    venue: "마쓰야마 시민회관",
    pref: "에히메",
    venueOriginal: "松山市民会館 大ホール",
    prefOriginal: "愛媛",
  },
  {
    date: "2027-03-15",
    time: "19:00",
    venue: "후쿠오카 선팔레스",
    pref: "후쿠오카",
    venueOriginal: "福岡サンパレス",
    prefOriginal: "福岡",
  },
  {
    date: "2027-03-16",
    time: "19:00",
    venue: "KDDI 이신 홀",
    pref: "야마구치",
    venueOriginal: "KDDI維新ホール",
    prefOriginal: "山口",
  },
  {
    date: "2027-03-24",
    time: "18:30",
    venue: "아이치현 예술극장 대홀",
    pref: "아이치",
    venueOriginal: "愛知県芸術劇場 大ホール",
    prefOriginal: "愛知",
  },
  {
    date: "2027-03-25",
    time: "18:30",
    venue: "아이치현 예술극장 대홀",
    pref: "아이치",
    venueOriginal: "愛知県芸術劇場 大ホール",
    prefOriginal: "愛知",
  },
  {
    date: "2027-03-30",
    time: "19:00",
    venue: "가나자와 가극좌",
    pref: "이시카와",
    venueOriginal: "金沢歌劇座",
    prefOriginal: "石川",
  },
  {
    date: "2027-03-31",
    time: "19:00",
    venue: "가나자와 가극좌",
    pref: "이시카와",
    venueOriginal: "金沢歌劇座",
    prefOriginal: "石川",
  },
  // 4월
  {
    date: "2027-04-08",
    time: "19:00",
    venue: "나라 100년회관",
    pref: "나라",
    venueOriginal: "なら100年会館（大ホール）",
    prefOriginal: "奈良",
  },
  {
    date: "2027-04-10",
    time: "18:00",
    venue: "오카야마 예술창조극장 하레노와 대극장",
    pref: "오카야마",
    venueOriginal: "岡山芸術創造劇場 ハレノワ 大劇場",
    prefOriginal: "岡山",
  },
  {
    date: "2027-04-11",
    time: "17:00",
    venue: "오카야마 예술창조극장 하레노와 대극장",
    pref: "오카야마",
    venueOriginal: "岡山芸術創造劇場 ハレノワ 大劇場",
    prefOriginal: "岡山",
  },
  {
    date: "2027-04-20",
    time: "19:00",
    venue: "삿포로 문화예술극장 hitaru",
    pref: "홋카이도",
    venueOriginal: "札幌文化芸術劇場 hitaru",
    prefOriginal: "北海道",
  },
  {
    date: "2027-04-21",
    time: "19:00",
    venue: "삿포로 문화예술극장 hitaru",
    pref: "홋카이도",
    venueOriginal: "札幌文化芸術劇場 hitaru",
    prefOriginal: "北海道",
  },
  {
    date: "2027-04-27",
    time: "19:00",
    venue: "페스티벌 홀",
    pref: "오사카",
    venueOriginal: "フェスティバルホール",
    prefOriginal: "大阪",
  },
  {
    date: "2027-04-28",
    time: "19:00",
    venue: "페스티벌 홀",
    pref: "오사카",
    venueOriginal: "フェスティバルホール",
    prefOriginal: "大阪",
  },
  // 5월
  {
    date: "2027-05-01",
    time: "18:00",
    venue: "다치카와 스테이지 가든",
    pref: "도쿄",
    venueOriginal: "立川ステージガーデン",
    prefOriginal: "東京",
  },
  {
    date: "2027-05-02",
    time: "18:00",
    venue: "다치카와 스테이지 가든",
    pref: "도쿄",
    venueOriginal: "立川ステージガーデン",
    prefOriginal: "東京",
  },
  {
    date: "2027-05-11",
    time: "19:00",
    venue: "센다이 선플라자 홀",
    pref: "미야기",
    venueOriginal: "仙台サンプラザホール",
    prefOriginal: "宮城",
  },
  {
    date: "2027-05-12",
    time: "19:00",
    venue: "센다이 선플라자 홀",
    pref: "미야기",
    venueOriginal: "仙台サンプラザホール",
    prefOriginal: "宮城",
  },
  {
    date: "2027-05-17",
    time: "19:00",
    venue: "컬츠 가와사키 홀",
    pref: "카나가와",
    venueOriginal: "カルッツかわさき ホール",
    prefOriginal: "神奈川",
  },
  {
    date: "2027-05-18",
    time: "19:00",
    venue: "컬츠 가와사키 홀",
    pref: "카나가와",
    venueOriginal: "カルッツかわさき ホール",
    prefOriginal: "神奈川",
  },
  {
    date: "2027-05-22",
    time: "18:00",
    venue: "와카야마 현민문화회관",
    pref: "와카야마",
    venueOriginal: "和歌山県民文化会館",
    prefOriginal: "和歌山",
  },
  {
    date: "2027-05-23",
    time: "18:00",
    venue: "와카야마 현민문화회관",
    pref: "와카야마",
    venueOriginal: "和歌山県民文化会館",
    prefOriginal: "和歌山",
  },
];
