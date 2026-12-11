import {
  LANG_STORAGE_KEY,
  LOCALIZED_PATHS,
  LOCALIZED_PREFIXES,
} from "./locales";

/**
 * 한국어 페이지 body 맨 앞에 넣는 인라인 스크립트(SiteShell) — 일본어·영어판이 있는
 * 페이지(locales.ts hasLocalizedPage와 같은 규칙)에 왔을 때 기억한 언어(언어 고르기) 또는 브라우저 언어로 그 언어 주소에 한 번
 * 옮긴다. 화면을 그리기 전에 돌아야 한국어가 번쩍이지 않아서 React가 아니라 문자열
 * 스크립트다. 브라우저 언어 규칙은 locales.ts의 pickBrowserLang과 같다(바꾸면 둘 다).
 * 검색 로봇은 옮기지 않는다(한국어 페이지가 검색에서 다른 언어판으로 바뀌지 않게).
 * 쿼리·해시(공유 코드 #code= 등)는 그대로 넘긴다.
 */
export function buildLangRedirectScript(): string {
  return `(function () {
  try {
    var paths = ${JSON.stringify(LOCALIZED_PATHS)};
    var prefixes = ${JSON.stringify(LOCALIZED_PREFIXES)};
    var path = location.pathname.length > 1 ? location.pathname.replace(/\\/+$/, "") : location.pathname;
    var localized = paths.indexOf(path) >= 0;
    for (var p = 0; p < prefixes.length; p++) {
      if (path === prefixes[p] || path.indexOf(prefixes[p] + "/") === 0) localized = true;
    }
    if (!localized) return;
    if (/bot|crawl|spider|slurp|preview/i.test(navigator.userAgent || "")) return;
    var saved = null;
    try { saved = localStorage.getItem(${JSON.stringify(LANG_STORAGE_KEY)}); } catch (e) {}
    var lang = saved;
    if (lang !== "ko" && lang !== "ja" && lang !== "en") {
      var list = (navigator.languages || []).map(function (l) { return String(l).toLowerCase(); });
      lang = "ko";
      if (list.length && !list.some(function (l) { return l.indexOf("ko") === 0; })) {
        lang = "en";
        for (var i = 0; i < list.length; i++) {
          if (list[i].indexOf("ja") === 0) { lang = "ja"; break; }
          if (list[i].indexOf("en") === 0) { lang = "en"; break; }
        }
      }
    }
    if (lang === "ko") return;
    document.documentElement.style.visibility = "hidden";
    // 이동이 막히면(오프라인에 그 언어판이 캐시에 없음, 사용자가 멈춤 등) 다시 보인다.
    setTimeout(function () { document.documentElement.style.visibility = ""; }, 3000);
    location.replace("/" + lang + (path === "/" ? "" : path) + location.search + location.hash);
  } catch (e) {}
})();`;
}
