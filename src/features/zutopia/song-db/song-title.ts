import type { Lang } from "@/i18n/locales";

/**
 * 사이트 전체의 곡(앨범) 제목 두 줄 — 세트리스트·곡 목록·곡 상세·앨범 수록곡·참전 기록 모두
 * 한국어 제목이 첫 줄(한국 팬이 훑기 쉽게),
 * 원제 · 영어가 둘째 줄. 한국어 제목이 비었으면 원제가 첫 줄. 겹치는 제목은 한 번만
 * (영어가 원제·한국어와 같거나 비면 빼고), 둘째 줄에 남는 게 없으면 null.
 * 일본어 페이지는 원제 / 영어, 영어 페이지는 영어(없으면 원제) / 원제 — 한국어 제목은
 * 보이지 않는다.
 */
export function setlistTitles(
  {
    title,
    titleKo,
    titleEn,
  }: {
    title: string;
    titleKo: string;
    titleEn: string;
  },
  lang: Lang = "ko",
): { primary: string; secondary: string | null } {
  if (lang !== "ko") {
    const en = titleEn.trim();
    const [primary, other] = lang === "ja" ? [title, en] : [en || title, title];
    return { primary, secondary: other && other !== primary ? other : null };
  }
  const primary = titleKo.trim() || title;
  const en = titleEn.trim();
  const rest = [
    title !== primary ? title : null,
    en && en !== title && en !== primary ? en : null,
  ].filter(Boolean);
  return { primary, secondary: rest.length ? rest.join(" · ") : null };
}

/**
 * 세트리스트 커버곡 줄의 제목 옆 괄호 원제 — 커버곡은 둘째 줄이 원곡 가수라 원제를
 * 여기에. 첫 줄이 이미 원제(일본어 화면, 영어 제목이 없는 영어 화면)면 null.
 */
export function coverTitleSuffix(
  entry: { title: string; titleKo: string; titleEn: string },
  lang: Lang = "ko",
): string | null {
  return setlistTitles(entry, lang).primary !== entry.title
    ? entry.title
    : null;
}
