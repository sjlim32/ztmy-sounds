import {
  APIKURA_PERFORMANCES,
  type TourPerformanceItem,
} from "@/data/tour-performances";
import type { Lang, PrefixedLang } from "@/i18n/locales";
import { getDictionary } from "@/i18n/dictionaries";
import { formatMonthDay } from "@/i18n/format";

/** 언어별로 바뀌는 표시값 — 날짜 문구는 날짜에서 만들어서 두지 않는다. */
export interface EventText {
  tourName: string;
  place: string;
  placeDesc?: string;
}

export interface Event {
  label: string;
  /** 모든 공연이 끝난 뒤의 라벨(마지막 공연일로부터 지난 시간을 보여줄 때) */
  doneLabel: string;
  accent: "home" | "away";
  tourName: string;
  tourImg: string;
  tourUrl: string;
  tourType?: string;
  place: string;
  placeDesc?: string;
  placeUrl: string;
  date: string;
  dateDisplay?: string;
  endDate?: string;
  time: string;
  performances?: TourPerformanceItem[];
  /** 일본어·영어 페이지의 투어 이름·장소 문구. 없으면 한국어 값 그대로. */
  i18n?: Record<PrefixedLang, EventText>;
}

export const visitEvent: Event = {
  label: "NEXT VISIT",
  doneLabel: "LAST VISIT",
  accent: "home",
  tourName: "사운드 플래닛 페스티널 2026",
  tourImg: "",
  tourUrl: "https://soundplanetfestival.co.kr/",
  tourType: "FESTIVAL",
  place: "PARADISE CITY",
  placeUrl: "https://maps.app.goo.gl/TXhUQEc1cXpRPY1b8",
  date: "2026.09.06",
  time: "20:50",
  i18n: {
    ja: { tourName: "SOUND PLANET FESTIVAL 2026", place: "PARADISE CITY" },
    en: { tourName: "SOUND PLANET FESTIVAL 2026", place: "PARADISE CITY" },
  },
};

// date는 "YYYY.MM.DD" 단일 날짜이거나, 다일차 공연(예: 2일간 열리는
// 페스티벌)이면 "YYYY.MM.DD·DD"처럼 가운데 점(·) 뒤에 마지막 날의 일(day)만
// 붙여서 씁니다(예: "2026.10.10·11" = 10/10~10/11). 화면에는 이 표기를 그대로
// 보여주면 되지만, 카운트다운/구조화 데이터처럼 실제 날짜 파싱이 필요한
// 곳에서는 가운데 점 앞부분(첫째 날)을 기준으로 계산합니다.
export function getEventStartDate(event: Event): string {
  return event.date.split("·")[0];
}

// 다일차 공연의 마지막 날짜. endDate가 명시되어 있으면 우선 반환하고,
// "YYYY.MM.DD·DD" 형식이면 시작일과 같은 해/월에 가운데 점 뒤 일(day)을
// 붙여 "YYYY.MM.DD"로 복원합니다. 가운데 점이 없으면 시작일과 동일합니다.
export function getEventEndDate(event: Event): string {
  if (event.endDate) return event.endDate;
  const [start, endDay] = event.date.split("·");
  if (!endDay) return start;
  const [year, month] = start.split(".");
  return `${year}.${month}.${endDay}`;
}

// 화면 표시용 날짜 문자열. dateDisplay가 지정되어 있으면 우선 사용하고,
// 없으면 event.date 표기를 그대로 보여줍니다.
export function formatEventDate(event: Event): string {
  return event.dateDisplay ?? event.date;
}

export const originEvent: Event = {
  label: "NEXT STAGE",
  doneLabel: "LAST STAGE",
  accent: "away",
  tourName: "아피쿠라 전기 「アピクラ電機」",
  tourImg: "/assets/info/apicula-denki_kv.webp",
  tourUrl: "https://zutomayo.net/apicula/",
  tourType: "HALL TOUR",
  place: "전국 홀 투어",
  placeDesc: "23개 도시",
  placeUrl: "https://maps.app.goo.gl/6JdViGdHH1Vwn6hX9",
  date: "2027.01.15",
  dateDisplay: "1월 15일 ~ 5월 23일",
  endDate: "2027.05.23",
  time: "18:00",
  performances: APIKURA_PERFORMANCES,
  i18n: {
    ja: {
      tourName: "アピクラ電機",
      place: "全国ホールツアー",
      placeDesc: "23都市",
    },
    en: {
      tourName: "APICULA-DENKI",
      place: "Nationwide hall tour",
      placeDesc: "23 cities",
    },
  },
};

/**
 * 언어별 표시값. 한국어는 데이터 그대로(dateDisplay 포함), 일본어·영어는 i18n 값과
 * 날짜에서 만든 기간("1月15日〜5月23日", "Jan 15 – May 23") — 하루짜리면 date 표기 그대로.
 */
export function eventText(
  event: Event,
  lang: Lang,
): EventText & { dateDisplay: string } {
  const text: EventText = (lang !== "ko" && event.i18n?.[lang]) || {
    tourName: event.tourName,
    place: event.place,
    placeDesc: event.placeDesc,
  };
  return { ...text, dateDisplay: displayDate(event, lang) };
}

function displayDate(event: Event, lang: Lang): string {
  if (lang === "ko") return formatEventDate(event);
  const start = getEventStartDate(event);
  const end = getEventEndDate(event);
  if (start === end) return event.date;
  const iso = (date: string) => date.replace(/\./g, "-");
  return getDictionary(lang).common.dateRange(
    formatMonthDay(iso(start), lang),
    formatMonthDay(iso(end), lang),
  );
}
