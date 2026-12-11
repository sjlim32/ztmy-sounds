import type { MetadataRoute } from "next";
import {
  LANGS,
  hasLocalizedPage,
  langSwitchHref,
  type Lang,
} from "@/i18n/locales";
import { SITE_URL } from "@/lib/seo";

type SitemapEntry = MetadataRoute.Sitemap[number];

/**
 * 일본어·영어판이 있는 주소면 한국어 항목 뒤에 /ja·/en 항목을 더하고, 세 항목 모두에
 * 서로를 가리키는 alternates.languages(hreflang)를 단다. 없는 주소는 그대로 하나.
 */
export function withLanguageAlternates(
  entry: SitemapEntry,
  path: string,
): MetadataRoute.Sitemap {
  if (!hasLocalizedPage(path)) return [entry];
  const urlFor = (lang: Lang) => `${SITE_URL}${langSwitchHref(path, lang)}`;
  const languages = Object.fromEntries(
    LANGS.map((lang) => [lang, urlFor(lang)]),
  );
  return LANGS.map((lang) => ({
    ...entry,
    url: lang === "ko" ? entry.url : urlFor(lang),
    alternates: { languages },
  }));
}
