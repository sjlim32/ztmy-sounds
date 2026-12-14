/**
 * 사이트 언어와 주소 규칙. 한국어는 접두어 없는 지금 주소, 일본어·영어는 `/ja`·`/en`
 * 접두어(app/[lang]). 번역된 페이지는 LOCALIZED_PATHS(정확한 경로)와 LOCALIZED_PREFIXES(그
 * 경로와 그 아래 전부)로만 — 나머지 페이지는 어느 언어에서 눌러도 한국어 페이지로 간다
 * (docs/CONVENTIONS.md "다국어").
 */
export type Lang = "ko" | "ja" | "en";
export type PrefixedLang = Exclude<Lang, "ko">;

export const LANGS: readonly Lang[] = ["ko", "ja", "en"];
export const PREFIXED_LANGS: readonly PrefixedLang[] = ["ja", "en"];

/** 언어 고르기로 고른 값(ko·ja·en) — 한국어 페이지의 자동 이동이 읽는다. */
export const LANG_STORAGE_KEY = "ztmy-sounds:lang";

/** 일본어·영어판이 있는 페이지(접두어 없는 경로) — 이 경로 정확히. */
export const LOCALIZED_PATHS: readonly string[] = ["/"];
/** 일본어·영어판이 있는 구역 — 이 경로와 그 아래 경로 전부. */
export const LOCALIZED_PREFIXES: readonly string[] = ["/zutopia"];

/** 언어 고르기에 보이는 이름 — 각 언어로 쓴다. */
export const LANG_LABEL: Readonly<Record<Lang, string>> = {
  ko: "한국어",
  ja: "日本語",
  en: "English",
};

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

export function langFromPath(pathname: string): Lang {
  const first = pathname.split("/")[1];
  return PREFIXED_LANGS.includes(first as PrefixedLang)
    ? (first as PrefixedLang)
    : "ko";
}

/** `/ja/zutopia/attendance` → `/zutopia/attendance`, `/ja` → `/` */
export function stripLangPrefix(pathname: string): string {
  if (langFromPath(pathname) === "ko") return pathname;
  return pathname.slice(3) || "/";
}

/** 메인 화면인가 — 한국어 `/`와 일본어·영어 `/ja`·`/en` 모두. */
export function isHomePath(pathname: string): boolean {
  return stripLangPrefix(pathname) === "/";
}

function trimTrailingSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** "/a/b?x=1#h" → ["/a/b", "?x=1#h"] — 경로와 그 뒤(쿼리·해시)를 나눈다. */
function splitPathSuffix(href: string): [string, string] {
  const index = href.search(/[?#]/);
  return index < 0 ? [href, ""] : [href.slice(0, index), href.slice(index)];
}

/** 접두어 없는 경로(쿼리·해시·끝 "/"는 무시)에 일본어·영어판이 있는지. */
export function hasLocalizedPage(path: string): boolean {
  const bare = trimTrailingSlash(splitPathSuffix(path)[0]);
  return (
    LOCALIZED_PATHS.includes(bare) ||
    LOCALIZED_PREFIXES.some(
      (prefix) => bare === prefix || bare.startsWith(`${prefix}/`),
    )
  );
}

/** 언어 고르기용 — 접두어 없는 경로에 그 언어 접두어(ko면 그대로). */
export function langSwitchHref(path: string, lang: Lang): string {
  if (lang === "ko") return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** 메뉴 링크용 — 그 언어판이 있는 페이지만 그 언어로, 나머지는 한국어 페이지. */
export function localizedHref(href: string, lang: Lang): string {
  if (!hasLocalizedPage(href)) return href;
  const [path, suffix] = splitPathSuffix(href);
  return `${langSwitchHref(path, lang)}${suffix}`;
}

/**
 * 브라우저 언어 목록(navigator.languages) → 사이트 언어. 한국어가 하나라도 있으면
 * 한국어(영어 OS를 쓰는 한국 팬을 영어판으로 보내지 않게), 없으면 일본어·영어 중 먼저
 * 나온 것, 그것도 없으면 영어(외국 팬에겐 한국어보다 영어가 낫다). 목록이 비면 판단할
 * 수 없어 한국어.
 */
export function pickBrowserLang(languages: readonly string[]): Lang {
  const lower = languages.map((language) => language.toLowerCase());
  if (lower.length === 0) return "ko";
  if (lower.some((language) => language.startsWith("ko"))) return "ko";
  for (const language of lower) {
    if (language.startsWith("ja")) return "ja";
    if (language.startsWith("en")) return "en";
  }
  return "en";
}

/**
 * 한국어 페이지에서 옮길 주소(없으면 null) — 인라인 스크립트(lang-redirect-script.ts)와
 * 같은 규칙을 페이지 안 이동(next/link로 들어와 스크립트가 다시 돌지 않는 경우)에 쓴다.
 * 기억한 언어가 우선, 없으면 브라우저 언어. 번역된 페이지만, 검색 로봇은 그대로.
 */
export function langRedirectTarget({
  path,
  search,
  hash,
  saved,
  languages,
  userAgent,
}: {
  path: string;
  search: string;
  hash: string;
  saved: string | null;
  languages: readonly string[];
  userAgent: string;
}): string | null {
  if (!hasLocalizedPage(path)) return null;
  if (/bot|crawl|spider|slurp|preview/i.test(userAgent)) return null;
  const lang = isLang(saved) ? saved : pickBrowserLang(languages);
  if (lang === "ko") return null;
  return `${langSwitchHref(trimTrailingSlash(path), lang)}${search}${hash}`;
}
