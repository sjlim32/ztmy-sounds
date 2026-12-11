import { SITE_URL } from "@/lib/seo";
import { langSwitchHref, type Lang } from "@/i18n/locales";
import type { ReceiptLang } from "./receipt/receipt-data";

export const ATTENDANCE_PATH = "/zutopia/attendance";

/**
 * 이미지(정사각형 QR·글자, 영수증 아래 주소)·공유 문구·공유 링크에 넣는 참전 기록 주소 —
 * 이미지 언어가 아니라 **페이지 언어**를 따른다. 한국어 페이지에서 만든 EN 영수증도
 * 한국어 주소라, 본 한국 친구가 영어판에 떨어지지 않는다. 외국 팬은 한국어 주소에서
 * 자동 이동(lang-redirect-script)이 그 언어로 옮긴다.
 */
export function attendancePageUrl(lang: Lang): string {
  return `${SITE_URL}${langSwitchHref(ATTENDANCE_PATH, lang)}`;
}

/** 영수증 언어 기본값 — 일본어·영어 페이지는 그 언어, 한국어 페이지는 EN(영수증 원래 기본값). */
export function defaultReceiptLang(lang: Lang): ReceiptLang {
  return lang === "ko" ? "en" : lang;
}
