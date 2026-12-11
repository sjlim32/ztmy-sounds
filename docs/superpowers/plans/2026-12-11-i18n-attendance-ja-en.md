# 다국어 1단계(참전 기록 + 공통 메뉴, 日本語·English) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/ja/zutopia/attendance`·`/en/zutopia/attendance`를 정적 페이지로 만들고, 참전 기록 화면 전체와 사이트 공통 메뉴의 문구를 일본어·영어로 보여 준다.

**Architecture:** 언어 값 `Lang = "ko" | "ja" | "en"`. 한국어는 지금 `app/(pages)` 그대로, 일본어·영어는 새 루트 레이아웃 `app/[lang]`(값 ja·en만) 아래. 두 루트 레이아웃은 공통 셸 `SiteShell`을 같이 쓰고, 셸이 `I18nProvider`로 사전을 내려 준다. 문구는 `src/i18n/dictionaries/{ko,ja,en}.ts`(ja·en은 ko의 타입을 만족해야 함). 한국어 참전 기록 페이지는 body 맨 앞 인라인 스크립트가 기억값·브라우저 언어로 한 번 옮긴다.

**Tech Stack:** Next.js 16 App Router(`output: "export"`), React 19, TypeScript, Tailwind v4, vitest(node 환경 — DOM 테스트 없음).

**Spec:** `docs/superpowers/specs/2026-12-11-i18n-attendance-ja-en-design.md`

## Global Constraints

- Next 16은 학습 데이터와 다르다 — 레이아웃·`generateStaticParams`·`params`(Promise)·`PageProps`/`LayoutProps`는 `node_modules/next/dist/docs/01-app/02-guides/internationalization.md`와 `.../03-api-reference`를 먼저 읽고 쓴다. 정적 내보내기라 proxy(미들웨어) 금지.
- 한국어 주소는 바뀌지 않는다(접두어 없음). 일본어·영어는 `/ja`, `/en` 접두어. 번역된 페이지 목록은 `LOCALIZED_PATHS = ["/zutopia/attendance"]` 한 곳.
- 언어 기억 키: localStorage `ztmy-sounds:lang`(값 `ko`|`ja`|`en`).
- 사이트 UI 규칙: 모서리 토큰(card 0 · control 2px · tag 0), 알약·그라데이션 버튼·강조 막대 금지, 글자 최소 `text-sm`(10px 금지), 카드는 꼭 필요할 때만.
- 팬 용어: 성불 → ja `成仏`·en `Heard live`, 성불 대기 → ja `成仏待ち`·en `Not yet heard`. 영수증 라벨(`share/receipt/receipt-labels.ts`)과 어긋나지 않게.
- 응답·주석·커밋 메시지는 한국어. 커밋은 작업 단위 하나에 한 문장, README 변경 기록 한 줄을 같은 커밋에. 커밋 전에 사용자에게 묻는다(일괄 승인을 받은 경우만 예외). 푸시 금지.
- 검사: `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build`. `prettier --write` 뒤 `src/features/zutopia/attendance/share/save-actions.test.ts`가 바뀌면 `git checkout --`로 되돌린다(이 작업과 무관한 기존 서식 차이).

## Review Focus

1. 공유 링크 `#code=…`·`?code=…`로 한국어 주소에 들어온 영어·일본어 브라우저 — 옮긴 뒤에도 코드가 그대로 남아 받은 기록 확인이 떠야 한다. (Task 2 테스트 `redirect-keeps-hash-and-query`)
2. 영어 OS를 쓰는 한국 팬(`navigator.languages = ["en-US", "ko-KR"]`) — 한국어에 남아야 한다. (Task 1 `browser-lang-prefers-korean-anywhere`)
3. localStorage를 못 쓰는 브라우저(사파리 사생활 보호 등) — 스크립트가 예외로 멈추지 않고 브라우저 언어로 판단해야 한다. (Task 2 `redirect-survives-storage-error`)
4. `/ja/zutopia/attendance`에서 헤더·즛토피아 메뉴의 "지금 위치" 표시와 뒤로 가기 — 접두어 때문에 경로 비교가 깨지면 안 된다. (Task 1 `strip-lang-prefix`, Task 4의 `useSitePath` 적용)
5. 사전에서 빠진 문구가 한국어로 섞여 나오는 것 — Task 8의 한글 검사 테스트가 범위 파일의 문자열·JSX 글자에 한글이 남으면 실패해야 한다.

---

### Task 1: 언어 값과 주소 규칙(순수 모듈)

**Files:**

- Create: `src/i18n/locales.ts`
- Test: `src/i18n/locales.test.ts`

**Interfaces:**

- Produces:
  - `type Lang = "ko" | "ja" | "en"`, `const LANGS: readonly Lang[]`(`["ko","ja","en"]`), `const PREFIXED_LANGS: readonly ("ja"|"en")[]`
  - `const LANG_STORAGE_KEY = "ztmy-sounds:lang"`
  - `const LOCALIZED_PATHS: readonly string[] = ["/zutopia/attendance"]`
  - `isLang(value: unknown): value is Lang`
  - `langFromPath(pathname: string): Lang` — `/ja`·`/en`으로 시작하면 그 값, 아니면 `ko`
  - `stripLangPrefix(pathname: string): string` — `/ja/zutopia/attendance` → `/zutopia/attendance`, `/ja` → `/`
  - `hasLocalizedPage(path: string): boolean` — 접두어 없는 경로, 끝 `/` 무시
  - `localizedHref(href: string, lang: Lang): string` — 메뉴 링크용. ko면 그대로, ja·en이면 `hasLocalizedPage`일 때만 접두어(아니면 한국어 페이지 그대로)
  - `langSwitchHref(path: string, lang: Lang): string` — 언어 고르기용, 접두어 없는 경로에 그 언어 접두어(ko면 그대로)
  - `pickBrowserLang(languages: readonly string[]): Lang`
  - `const LANG_LABEL: Record<Lang, string>` = `{ ko: "한국어", ja: "日本語", en: "English" }`

- [ ] **Step 1: 실패하는 테스트**

```ts
test("lang-from-path", () => {
  expect(langFromPath("/ja/zutopia/attendance")).toBe("ja");
  expect(langFromPath("/en")).toBe("en");
  expect(langFromPath("/zutopia/attendance")).toBe("ko");
  expect(langFromPath("/japan")).toBe("ko");
});
test("strip-lang-prefix", () => {
  expect(stripLangPrefix("/ja/zutopia/attendance")).toBe("/zutopia/attendance");
  expect(stripLangPrefix("/en")).toBe("/");
  expect(stripLangPrefix("/zutopia/songs")).toBe("/zutopia/songs");
});
test("localized-href-only-for-translated-pages", () => {
  expect(localizedHref("/zutopia/attendance", "ja")).toBe(
    "/ja/zutopia/attendance",
  );
  expect(localizedHref("/zutopia/songs", "ja")).toBe("/zutopia/songs");
  expect(localizedHref("/zutopia/attendance", "ko")).toBe(
    "/zutopia/attendance",
  );
  expect(hasLocalizedPage("/zutopia/attendance/")).toBe(true);
});
test("lang-switch-href", () => {
  expect(langSwitchHref("/zutopia/attendance", "en")).toBe(
    "/en/zutopia/attendance",
  );
  expect(langSwitchHref("/zutopia/attendance", "ko")).toBe(
    "/zutopia/attendance",
  );
});
test("browser-lang-prefers-korean-anywhere", () => {
  expect(pickBrowserLang(["en-US", "ko-KR"])).toBe("ko");
  expect(pickBrowserLang(["ja-JP", "en"])).toBe("ja");
  expect(pickBrowserLang(["en-GB", "ja"])).toBe("en");
  expect(pickBrowserLang(["zh-TW", "es"])).toBe("en");
  expect(pickBrowserLang([])).toBe("ko");
});
```

- [ ] **Step 2: 실행해 실패 확인** — `pnpm vitest run src/i18n/locales.test.ts` → FAIL(모듈 없음)
- [ ] **Step 3: 구현** — `pickBrowserLang`: 목록에 `ko`로 시작하는 값이 있으면 ko, 없으면 `ja`/`en`으로 시작하는 첫 값, 그것도 없으면 목록이 비었을 때 ko(판단 불가 — 옮기지 않음), 아니면 en. 대소문자 무시.
- [ ] **Step 4: 통과 확인** — 같은 명령 → PASS
- [ ] **Step 5: 커밋은 Task 4 끝에 함께**(이 모듈만으로는 화면 변화가 없다).

### Task 2: 한국어 페이지 자동 이동 스크립트

**Files:**

- Create: `src/i18n/lang-redirect-script.ts`
- Test: `src/i18n/lang-redirect-script.test.ts`

**Interfaces:**

- Consumes: `LANG_STORAGE_KEY`, `LOCALIZED_PATHS`(Task 1)
- Produces: `buildLangRedirectScript(): string` — 인라인 `<script>`에 그대로 넣는 자체 완결 JS(ES2017, 바깥 참조 없음, `try`로 감쌈). 동작: 지금 경로(끝 `/` 무시)가 `LOCALIZED_PATHS`에 있고, user agent가 `/bot|crawl|spider|slurp|preview/i`가 아니고, 기억값(`localStorage`, 읽기 실패는 없음으로)이 `ja`/`en`이거나 기억값이 없고 브라우저 언어 판별(Task 1과 같은 규칙 — 스크립트 안에 같은 로직을 JS로) 결과가 ja/en이면 `document.documentElement.style.visibility = "hidden"` 후 `location.replace("/" + lang + pathname + search + hash)`. 기억값 `ko`면 아무것도 안 함.

- [ ] **Step 1: 실패하는 테스트** — 스크립트를 `new Function("window", "document", "navigator", "localStorage", "location", script)`로 가짜 객체에 돌리는 도우미 `run({ pathname, search, hash, languages, userAgent, saved, storageThrows })` → `{ replacedTo: string | null, hidden: boolean }`.

```ts
test("redirect-by-browser-lang", () => {
  expect(
    run({ pathname: "/zutopia/attendance", languages: ["ja-JP"] }).replacedTo,
  ).toBe("/ja/zutopia/attendance");
});
test("redirect-keeps-hash-and-query", () => {
  expect(
    run({
      pathname: "/zutopia/attendance",
      search: "?code=ZT1x",
      hash: "#manage",
      languages: ["en-US"],
    }).replacedTo,
  ).toBe("/en/zutopia/attendance?code=ZT1x#manage");
});
test("redirect-saved-wins", () => {
  expect(
    run({ pathname: "/zutopia/attendance", languages: ["ja"], saved: "ko" })
      .replacedTo,
  ).toBeNull();
  expect(
    run({ pathname: "/zutopia/attendance", languages: ["ko"], saved: "en" })
      .replacedTo,
  ).toBe("/en/zutopia/attendance");
});
test("redirect-only-localized-pages", () => {
  expect(
    run({ pathname: "/zutopia/songs", languages: ["ja"] }).replacedTo,
  ).toBeNull();
});
test("redirect-skips-bots", () => {
  expect(
    run({
      pathname: "/zutopia/attendance",
      languages: ["en-US"],
      userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)",
    }).replacedTo,
  ).toBeNull();
});
test("redirect-survives-storage-error", () => {
  const result = run({
    pathname: "/zutopia/attendance",
    languages: ["ja"],
    storageThrows: true,
  });
  expect(result.replacedTo).toBe("/ja/zutopia/attendance");
});
test("redirect-hides-before-leaving", () => {
  expect(
    run({ pathname: "/zutopia/attendance/", languages: ["ja"] }).hidden,
  ).toBe(true);
});
```

- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/i18n/lang-redirect-script.test.ts` → FAIL
- [ ] **Step 3: 구현** — `LOCALIZED_PATHS`·`LANG_STORAGE_KEY`는 `JSON.stringify`로 문자열에 넣는다.
- [ ] **Step 4: 통과 확인** → PASS

### Task 3: 사전과 공급자

**Files:**

- Create: `src/i18n/dictionaries/ko.ts`, `src/i18n/dictionaries/ja.ts`, `src/i18n/dictionaries/en.ts`, `src/i18n/dictionaries/index.ts`, `src/i18n/I18nProvider.tsx`
- Test: `src/i18n/dictionaries/dictionaries.test.ts`

**Interfaces:**

- Produces:
  - `ko.ts`: `export const ko = { common: {...}, attendance: {...} }` (`as const` 쓰지 않음 — 값 타입이 `string`·함수로 넓어지게). 문장에 숫자가 끼면 함수 `(n: number) => string`. 이 Task에서는 `common`만 채우고 `attendance: {}`로 둔다(Task 6·7이 채움).
  - `index.ts`: `export type Dictionary = typeof ko`, `export const DICTIONARIES: Record<Lang, Dictionary>`, `export function getDictionary(lang: Lang): Dictionary`
  - `ja.ts`/`en.ts`: `export const ja: Dictionary = {...}` — 키가 빠지면 타입 오류.
  - `I18nProvider.tsx`("use client"): `I18nProvider({ lang, children })`, `useI18n(): { lang: Lang; t: Dictionary }`. 세 사전을 모두 import한다(문구 양이 작아 언어별 지연 로드는 하지 않음 — 클라이언트 컴포넌트가 함수 값을 쓰려면 props로 넘길 수 없어서).
  - `common`에 들어갈 것: 사이트 페이지 이름(`SITE_PAGES` 라벨), 뒤로 가기 문구(`PARENT_LABELS`·기본값), 즛토피아 메뉴 라벨(`ZUTOPIA_NAV_ITEMS`), "메인으로", 검색 버튼("검색"·"통합 검색"), 바닥글(비공식 팬 페이지·출처·건의), 설치 배너 문구, 닫기, 언어 고르기 라벨.

- [ ] **Step 1: 실패하는 테스트**

```ts
test("dictionaries-same-keys", () => {
  // 타입이 잡지만, 빈 문자열로 채운 칸도 잡는다
  const leaves = (value: unknown, path = ""): [string, unknown][] =>
    typeof value === "object" && value !== null
      ? Object.entries(value).flatMap(([k, v]) => leaves(v, `${path}.${k}`))
      : [[path, value]];
  const koKeys = leaves(ko).map(([k]) => k);
  for (const dict of [ja, en]) {
    expect(leaves(dict).map(([k]) => k)).toEqual(koKeys);
    for (const [key, value] of leaves(dict)) expect(value, key).not.toBe("");
  }
});
test("ja-en-have-no-hangul", () => {
  for (const dict of [ja, en])
    for (const [key, value] of leaves(dict))
      if (typeof value === "string") expect(value, key).not.toMatch(/[가-힣]/);
  // 함수 값은 숫자 3을 넣어 확인
});
```

- [ ] **Step 2: 실패 확인** → FAIL
- [ ] **Step 3: 구현** — 위 Interfaces대로. 함수 값도 `leaves`가 함수 자체를 잎으로 보게 두고, 한글 검사는 `typeof value === "function" ? value(3) : value`.
- [ ] **Step 4: 통과 확인** → PASS

### Task 4: 공통 셸·`[lang]` 루트 레이아웃·공통 메뉴 번역·언어 고르기

**Files:**

- Create: `src/app/site-shell.tsx`(서버 컴포넌트, 폰트 정의·html/body·머리·바닥글 전부 — 지금 `(pages)/layout.tsx` 본문을 옮김. `next/font` 경로는 새 위치 기준으로 고침), `src/app/[lang]/layout.tsx`, `src/app/[lang]/zutopia/layout.tsx`, `src/i18n/useSitePath.ts`, `src/components/LangSwitcher.tsx`
- Modify: `src/app/(pages)/layout.tsx`(메타데이터만 남기고 `<SiteShell lang="ko">`), `src/components/SiteHeader.tsx`, `src/components/mobile/MobileHeader.tsx`, `src/components/Footer.tsx`, `src/components/InstallPromptBanner.tsx`, `src/components/site-pages.ts`, `src/features/zutopia/nav.ts`, `src/features/zutopia/components/ZutopiaHeaderNav.tsx`, `src/features/zutopia/components/ZutopiaScrollArea.tsx`, `src/features/zutopia/search/components/ZutopiaSearchButton.tsx`, `src/components/GuideDimOverlay.tsx`(경로만), `src/lib/seo.ts`
- Test: `src/components/site-pages.test.ts`(있으면 고침), `src/i18n/locales.test.ts`

**Interfaces:**

- Consumes: Task 1 전부, `buildLangRedirectScript`(Task 2), `I18nProvider`·`getDictionary`(Task 3)
- Produces:
  - `SiteShell({ lang: Lang; children })` — `<html lang={lang}>`, body 맨 앞에 `lang === "ko"`일 때만 `<script dangerouslySetInnerHTML={{ __html: buildLangRedirectScript() }} />`, 안쪽 전체를 `<I18nProvider lang={lang}>`로 감쌈. 구조화 데이터·GA·Serwist 등 나머지는 지금과 같게.
  - `[lang]/layout.tsx`: `generateStaticParams() → [{ lang: "ja" }, { lang: "en" }]`, `export const dynamicParams = false`, `generateMetadata`로 언어별 사이트 제목 템플릿·설명·`openGraph.locale`(`ja_JP`·`en_US`). 렌더는 `<SiteShell lang={lang}>`.
  - `[lang]/zutopia/layout.tsx`: `(pages)/zutopia/layout.tsx`와 같은 `ZutopiaScrollArea`, 언어별 제목 템플릿.
  - `useSitePath(): { lang: Lang; path: string }` — `usePathname()`에서 접두어를 뗀 경로. 셸 컴포넌트들의 `usePathname()` 비교는 전부 `path`로 바꾼다.
  - `SITE_PAGES`·`ZUTOPIA_NAV_ITEMS`의 `label`은 사전 키(`labelKey`)로 바꾸거나 컴포넌트가 사전에서 고름 — 방식은 구현자 판단. `getParentPage(pathname, t)`처럼 라벨을 사전에서 받게.
  - 메뉴 `href`는 `localizedHref(href, lang)`를 거친다(번역된 페이지만 그 언어로, 나머지는 한국어 페이지).
  - `LangSwitcher`: 지금 경로가 `hasLocalizedPage`일 때만 그림. 지금 언어 이름 + 아래 화살표 버튼 → 기존 `Popover`에 세 언어 링크(`langSwitchHref`), 누르면 `localStorage[LANG_STORAGE_KEY]`에 저장(실패 무시) 후 이동(전체 새로고침 `<a>` — 루트 레이아웃이 달라서). PC는 `SiteHeader` 오른쪽 끝, 모바일은 `MobileHeader` 오른쪽(홈 버튼 왼쪽). 글자 `text-sm`.
  - `seo.ts`: `BASE_OPEN_GRAPH`는 한국어 그대로 두고 언어별 locale을 고르는 `openGraphLocale(lang)` 추가.

- [ ] **Step 1: 실패하는 테스트**(경로·라벨 규칙만 — 컴포넌트는 node 환경이라 테스트하지 않음)

```ts
test("parent-page-label-from-dictionary", () => {
  expect(
    getParentPage("/zutopia/attendance", getDictionary("ja").common)?.href,
  ).toBe("/zutopia");
  expect(
    getParentPage("/zutopia/attendance", getDictionary("ja").common)?.label,
  ).not.toMatch(/[가-힣]/);
});
test("find-site-page-after-strip", () => {
  expect(findSitePage(stripLangPrefix("/en/zutopia/attendance"))?.href).toBe(
    "/zutopia",
  );
});
```

- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/components src/i18n` → FAIL
- [ ] **Step 3: 구현** — 위 Interfaces. `(pages)/layout.tsx`의 메타데이터(키워드 등)는 한국어 그대로.
- [ ] **Step 4: 통과 + 검사** — `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src` → 모두 통과
- [ ] **Step 5: 빌드 확인** — `pnpm build` → 성공, 한국어 페이지 수 그대로. 이 시점엔 `[lang]` 아래 페이지가 없으므로 `/ja` HTML이 없어도 정상(Task 5에서 생김). 빌드가 "page 없는 dynamic segment"로 실패하면 Task 5의 페이지 파일을 이 Task로 당겨 오고 Ruling으로 남긴다.
- [ ] **Step 6: 커밋**(사용자에게 묻고) — README 변경 기록에 "다국어 준비: 공통 셸·사전·언어별 주소 규칙" 한 줄.

```bash
git add src/i18n src/app src/components src/features/zutopia/nav.ts src/features/zutopia/components src/features/zutopia/search/components/ZutopiaSearchButton.tsx src/lib/seo.ts README.md
git commit -m "feat: 일본어·영어 주소(/ja·/en)용 공통 셸과 사전·언어 고르기를 만들고 공통 메뉴 문구를 사전으로 옮김"
```

### Task 5: 참전 기록 언어별 페이지와 데이터 표시(제목·공연명·지역·날짜)

**Files:**

- Create: `src/app/[lang]/zutopia/attendance/page.tsx`, `src/features/zutopia/attendance/load-page-props.ts`(지금 `page.tsx`의 데이터 읽기를 옮김), `src/features/zutopia/attendance/localize.ts`
- Modify: `src/app/(pages)/zutopia/attendance/page.tsx`, `src/features/zutopia/song-db/song-title.ts`, `src/features/zutopia/attendance/components/date-format.ts`, `src/features/zutopia/attendance/picker-groups.ts`
- Test: `src/features/zutopia/song-db/song-title.test.ts`(없으면 만듦), `src/features/zutopia/attendance/localize.test.ts`, `src/features/zutopia/attendance/picker-groups.test.ts`

**Interfaces:**

- Consumes: `Lang`, `LANGS`, `getDictionary`(Task 1·3)
- Produces:
  - `loadAttendancePageProps(): Promise<AttendanceViewProps의 데이터 부분>` — 두 페이지가 같이 씀.
  - `setlistTitles(titles, lang: Lang = "ko")` — ko는 지금과 같음. ja: primary = `title`, secondary = `titleEn`(원제와 같거나 비면 null). en: primary = `titleEn || title`, secondary = `title`(primary와 같으면 null). 한국어 제목은 ja·en에서 보이지 않음.
  - `unitTitle(unit: LiveUnit, lang: Lang): string` — ko `titleKo ?? title`, ja `title`, en `titleEn ?? title`.
  - `unitPlace(unit: LiveUnit, lang: Lang): string` — ko `city`, ja·en `regionOriginal ?? city`.
  - `formatDateWithWeekday(date, lang: Lang = "ko")` — ko `(토)`, ja `(土)`, en `(Sat)`.
  - `groupUnitsByYear(units, lang: Lang = "ko")` — 묶음 제목에 `unitTitle`.
  - `AttendanceView`에 `lang` prop은 넣지 않는다 — `useI18n().lang`을 쓴다.
  - 페이지 메타데이터: 세 페이지 모두 `alternates: { canonical, languages: { ko: "/zutopia/attendance", ja: "/ja/zutopia/attendance", en: "/en/zutopia/attendance", "x-default": "/zutopia/attendance" }, types: FEED_ALTERNATE_TYPES }`. 제목·설명은 사전 `attendance.meta`(Task 6에서 채우는 사전 칸을 이 Task에서 먼저 만든다).

- [ ] **Step 1: 실패하는 테스트**

```ts
test("setlist-titles-ja", () => {
  expect(
    setlistTitles(
      {
        title: "秒針を噛む",
        titleKo: "초침을 깨물다",
        titleEn: "Byoushinwo Kamu",
      },
      "ja",
    ),
  ).toEqual({ primary: "秒針を噛む", secondary: "Byoushinwo Kamu" });
});
test("setlist-titles-en", () => {
  expect(
    setlistTitles(
      {
        title: "秒針を噛む",
        titleKo: "초침을 깨물다",
        titleEn: "Byoushinwo Kamu",
      },
      "en",
    ),
  ).toEqual({ primary: "Byoushinwo Kamu", secondary: "秒針を噛む" });
  expect(
    setlistTitles(
      { title: "JK BOMBER", titleKo: "", titleEn: "JK BOMBER" },
      "en",
    ),
  ).toEqual({ primary: "JK BOMBER", secondary: null });
});
test("unit-title-and-place", () => {
  const unit = {
    title: "INTENSE II",
    titleKo: "인텐스 II",
    titleEn: null,
    city: "오사카",
    regionOriginal: "大阪",
  } as LiveUnit;
  expect(unitTitle(unit, "ja")).toBe("INTENSE II");
  expect(unitTitle(unit, "en")).toBe("INTENSE II");
  expect(unitTitle(unit, "ko")).toBe("인텐스 II");
  expect(unitPlace(unit, "en")).toBe("大阪");
  expect(unitPlace({ ...unit, regionOriginal: null }, "ja")).toBe("오사카");
});
test("date-weekday-by-lang", () => {
  expect(formatDateWithWeekday("2026-03-14", "ja")).toBe("2026.03.14 (土)");
  expect(formatDateWithWeekday("2026-03-14", "en")).toBe("2026.03.14 (Sat)");
});
```

그리고 `picker-groups.test.ts`에 `group-title-by-lang`(ja면 묶음 제목이 원래 제목).

- [ ] **Step 2: 실패 확인** → FAIL
- [ ] **Step 3: 구현** — 위 Interfaces. 마지막 예(`regionOriginal` 없음 → 한글 도시명)는 데이터가 없을 때의 대체값이라 허용(Task 8 한글 검사는 소스 글자만 본다).
- [ ] **Step 4: 통과 + 빌드** — `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm build` → `out/ja/zutopia/attendance.html`·`out/en/zutopia/attendance.html`(또는 폴더 형태)가 생기고 `<html lang="ja">`/`"en"`.

### Task 6: 참전 기록 화면 문구 → 사전

**Files:**

- Modify: `src/features/zutopia/attendance/components/AttendanceView.tsx`, `ManageScreen.tsx`, `AttendPicker.tsx`, `AttendanceResult.tsx`, `SharePanel.tsx`, `src/features/zutopia/attendance/screen.ts`(`SCREEN_LABEL` → 사전 키), `share-import.ts`·`storage.ts` 등 사용자에게 보이는 메시지를 만드는 attendance 모듈, `src/components/SidePanel.tsx`(닫기 라벨), `src/i18n/dictionaries/*.ts`
- Test: `src/features/zutopia/attendance/screen.test.ts`(라벨 검사를 키로), 메시지를 만드는 모듈의 기존 테스트

**Interfaces:**

- Consumes: `useI18n`(Task 3), `unitTitle`·`unitPlace`·`setlistTitles(…, lang)`·`formatDateWithWeekday(…, lang)`(Task 5)
- Produces:
  - `screenTrail(screen)`이 `{ screen, labelKey: keyof Dictionary["attendance"]["screens"] }[]`를 돌려주고 화면이 사전에서 고름. 테스트 `trail-names-each-step`은 키로 바꿈.
  - 순수 모듈이 한국어 메시지를 만들던 곳은 메시지 대신 종류(코드)를 돌려주고 화면이 사전으로 바꾼다(예: `"공유 링크"` → `source: "link"`).
  - 사전 `attendance` 칸: 화면별로 나눈다(`home`, `manage`, `view`, `picker`, `result`, `share`, `notices`, `screens`, `meta`). 숫자가 낀 문구는 함수(`attendedCount: (n) => ...`; ko `${n}회`, ja `${n}回`, en `${n} lives`).

- [ ] **Step 1: 테스트 고치기(실패)** — `screen.test.ts`의 라벨 검사를 `labelKey` 검사로 바꾸고 `pnpm vitest run src/features/zutopia/attendance` → FAIL
- [ ] **Step 2: 구현** — 파일마다 사용자에게 보이는 한국어(글자·`aria-label`·`title`·`placeholder`·알림 문구)를 사전으로. 일본어·영어 문구를 쓴다(팬 용어는 Global Constraints).
- [ ] **Step 3: 통과 + 검사** — `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src` → 통과

### Task 7: 이미지·공유 문구·주소를 페이지 언어로

**Files:**

- Modify: `src/features/zutopia/attendance/share/ImageChooser.tsx`, `ImageResultScreen.tsx`, `ShareImage.tsx`, `save-actions.ts`, `QrCode.tsx`(문구만), `receipt/ReceiptImage.tsx`(주소만), `components/SharePanel.tsx`(`PAGE_PATH`), `src/i18n/dictionaries/*.ts`
- Test: `src/features/zutopia/attendance/share/share-url.test.ts`, `save-actions.test.ts`(메시지가 바뀌면)

**Interfaces:**

- Consumes: `Lang`, `langSwitchHref`, `SITE_URL`
- Produces:
  - `attendancePageUrl(lang: Lang): string` — `https://ztmy-sounds.fans/zutopia/attendance` / `…/ja/zutopia/attendance` / `…/en/zutopia/attendance`. `SHARE_PAGE_URL` 상수를 대체(정사각형 QR·글자, 영수증 아래 주소, 공유 문구, `SharePanel`의 공유 링크 주소 모두 **페이지 언어**).
  - `ShareImage`: 항목 이름은 사전, 곡 제목은 `setlistTitles(…, lang)`.
  - 영수증 언어 기본값: `lang === "ko" ? "en" : lang`.
  - 공유 문구: ko는 지금 그대로, ja·en은 사전(해시태그 `#ずとまよ`는 공통).

- [ ] **Step 1: 실패하는 테스트**

```ts
test("attendance-page-url-by-lang", () => {
  expect(attendancePageUrl("ko")).toBe(
    "https://ztmy-sounds.fans/zutopia/attendance",
  );
  expect(attendancePageUrl("ja")).toBe(
    "https://ztmy-sounds.fans/ja/zutopia/attendance",
  );
});
```

- [ ] **Step 2: 실패 확인** → FAIL
- [ ] **Step 3: 구현**
- [ ] **Step 4: 통과 + 검사** → 통과

### Task 8: 한글 검사·문서·확인

**Files:**

- Create: `src/i18n/no-hangul-in-scope.test.ts`
- Modify: `README.md`, `docs/CONVENTIONS.md`(새 절 "### 다국어(일본어·영어)": 주소 규칙, `LOCALIZED_PATHS`, 사전 구조와 타입 규칙, 자동 이동 규칙, 페이지 언어로 정하는 주소, 새 페이지를 번역할 때 할 일 목록), `docs/STACK.md`(i18n 방식 한 줄)

**Interfaces:**

- Produces: 범위 파일 목록(Task 4·6·7에서 고친 컴포넌트, `src/features/zutopia/attendance/**`의 테스트 아닌 파일)을 읽어 주석(`//`, `/* */`, `{/* */}`)을 지운 뒤 한글이 남으면 실패. 예외 파일은 테스트 안 목록에 이유 한 줄과 함께(예: `share/receipt/receipt-labels.ts` — 한국어 영수증 라벨). 사전 파일(`src/i18n/dictionaries/ko.ts`)은 대상 아님.

- [ ] **Step 1: 테스트 작성** — `test("no-hangul-in-translated-scope")`. 지금 상태로 돌려 통과해야 한다(Task 6·7이 다 옮겼다면). 실패하면 남은 문구를 사전으로 옮긴다.
- [ ] **Step 2: 일부러 깨 보기** — 범위 파일 하나에 `"테스트"` 글자를 넣어 FAIL 확인 후 되돌림.
- [ ] **Step 3: 전체 검사** — `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` → 통과. `out/` 아래 일본어 페이지 HTML에 `lang="ja"`와 일본어 제목(`<title>`)이 있는지 `grep`으로 확인.
- [ ] **Step 4: 문서** — README 변경 기록 한 줄(예: "참전 기록을 일본어·영어로: /ja·/en 주소, 브라우저 언어로 자동 이동, 위쪽 메뉴에서 언어 고르기, 이미지·공유 주소도 그 언어로"), CONVENTIONS·STACK.
- [ ] **Step 5: 커밋**(사용자에게 묻고) — Task 5~8을 한 커밋으로.

```bash
git add src README.md docs/CONVENTIONS.md docs/STACK.md
git commit -m "feat: 참전 기록 페이지를 일본어·영어(/ja·/en)로 열 수 있게 하고 화면·이미지·공유 주소 문구를 그 언어로 표시"
```
