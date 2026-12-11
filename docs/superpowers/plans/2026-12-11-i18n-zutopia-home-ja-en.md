# 다국어 2단계(메인 + ZUTOPIA 전체, 日本語·English) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 메인 `/`과 ZUTOPIA 전체(첫 화면·곡·앨범·공연 목록과 상세·연혁·통계·퀴즈)를 `/ja`·`/en` 정적 페이지로도 만들고, 화면 문구는 사전으로, 데이터 이름은 원어·영어로 보여 준다.

**Architecture:** 1단계 구조(`app/[lang]` 루트 레이아웃, `SiteShell`, `I18nProvider`, `src/i18n/dictionaries`)를 넓힌다. 페이지 본문은 언어를 받는 공용 서버 컴포넌트(1단계 `AttendancePage`와 같은 꼴)로 옮기고 `(pages)`와 `[lang]` 양쪽 page 파일이 그것을 부른다. 번역 범위는 "정확한 경로 + 경로 접두어" 규칙 하나(`hasLocalizedPage`)로 정하고 언어 고르기·자동 이동·링크가 모두 이 규칙을 쓴다. 데이터 계층은 한국어로 가공된 글자 대신 원본 값(원제·영어 제목·ISO 날짜·지역 원문)을 넘기고, 화면이 언어에 맞춰 고른다.

**Tech Stack:** Next.js 16 App Router(`output: "export"`), React 19, TypeScript, Tailwind v4, vitest(node 환경), Supabase(빌드 때만).

**Spec:** `docs/superpowers/specs/2026-12-11-i18n-zutopia-home-ja-en-design.md` (1단계 `docs/superpowers/specs/2026-12-11-i18n-attendance-ja-en-design.md` 위에 얹힘)

## Global Constraints

- Next 16은 학습 데이터와 다르다 — `generateStaticParams`·`params`(Promise)·`PageProps`/`LayoutProps`·route handler 정적 내보내기는 `node_modules/next/dist/docs/`를 먼저 읽고 쓴다. 라우트를 더한 뒤엔 `pnpm exec next typegen`(안 하면 `PageProps<"/[lang]/...">` 타입 오류).
- 한국어 주소·한국어 화면 결과는 바뀌지 않는다(문구를 사전으로 옮겨도 같은 글자). 기존 테스트의 한국어 기대값은 고치지 않는다(뺀 함수 인자 등 모양 변화만 허용).
- 번역 범위: 정확한 경로 `/`, 접두어 `/zutopia`(그 자체와 아래 전부). 가이드·슬램·정보·크레딧은 한국어 페이지로.
- 이름 고르기: 곡·앨범·공연·투어 제목 — ja `title`, en `title_en ?? title`(1단계 `setlistTitles`/`unitTitle` 규칙). 지역·공연장 — "原名 (한국어)"면 괄호 앞 원문, 괄호 없는 한글 값은 표(`place-names.ts`), 나머지는 값 그대로. 나라 — 표. 편곡자·MV 감독·협업 문구 — 표(`people-names.ts`), 표에 없으면 값 그대로.
- 원어 이름 표(편곡자·공연장 등)는 공식·신뢰할 만한 출처로 확인한 것만 넣는다. 확인 못 한 이름은 표에서 빼고(한글 그대로 나옴) 마지막 보고에 목록으로.
- 사이트 UI 규칙: 모서리 토큰(card 0 · control 2px · tag 0), 알약·그라데이션 버튼 금지, 글자 최소 `text-sm`, 카드 최소화. 레이아웃은 바꾸지 않는다(글자만).
- 팬 용어: 1단계 사전·영수증 라벨을 따른다(成仏 / 成仏待ち, Heard live / Not yet heard). 일본어 공연 용어 セトリ·公演·ツアー·初披露, 영어 setlist·show·tour·live debut.
- 응답·주석·커밋 메시지는 한국어. 커밋은 작업 단위 하나에 한 문장 + README 로그 한 줄을 같은 커밋에. 커밋 전에 사용자에게 묻는다(일괄 승인 예외). 푸시 금지.
- 검사: `pnpm vitest run`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, 마지막에 `rm -rf .next/cache/fetch-cache && pnpm build`. `prettier --write`가 범위 밖 파일을 바꾸면 그 파일만 `git checkout --`.

## Review Focus

1. 쿼리·해시가 붙은 ZUTOPIA 링크(`/zutopia/songs?song=x`, `/zutopia/lives/slug#2026-01-15`)를 일본어 페이지에서 누르거나 한국어 주소로 들어온 일본어 브라우저 — 접두어가 붙고 쿼리·해시가 남아야 한다. (Task 1 `localized-href-keeps-query-and-hash`, `redirect-prefix-keeps-query-and-hash`)
2. 일본어 페이지에서 가이드·슬램 링크 — 한국어 페이지로 가야 하고, 자동 이동이 가이드를 `/ja/guide`(없는 페이지)로 보내면 안 된다. (Task 1 `redirect-skips-unlocalized`)
3. 데이터의 한글 전용 값(서울·인천, 고려대학교 화정체육관, 나라 이름, 편곡자 한글 표기, "영화 - 『Character』 타이업")이 일본어·영어 화면에 한글로 나오는 것. (Task 2 테스트 + Task 12 빌드 결과 훑기)
4. 통계 전체 순위(`stats.json`)를 일본어 페이지가 한국어 파일에서 받는 것 — 언어별 파일을 받아야 한다. (Task 9 `stats-json-path-by-lang`)
5. 한국어 페이지 결과가 바뀌는 것 — 문구 이동 뒤에도 기존 한국어 테스트가 그대로 통과해야 하고, 빌드 HTML 비교에서 한국어 메인·통계가 같아야 한다. (Task 12 Step 3)

---

### Task 1: 번역 범위 규칙을 접두어로 넓히기

**Files:**
- Modify: `src/i18n/locales.ts`, `src/i18n/lang-redirect-script.ts`
- Test: `src/i18n/locales.test.ts`, `src/i18n/lang-redirect-script.test.ts`

**Interfaces:**
- Produces:
  - `LOCALIZED_PATHS: readonly string[] = ["/"]` (정확히 이 경로), `LOCALIZED_PREFIXES: readonly string[] = ["/zutopia"]` (그 경로와 `prefix + "/"`로 시작하는 경로)
  - `hasLocalizedPage(path: string): boolean` — `?`·`#` 뒤와 끝 `/`를 떼고 판단
  - `localizedHref(href, lang)` — `?query#hash`를 보존하며 경로 부분에만 접두어
  - `langRedirectTarget`·인라인 스크립트 — 같은 규칙(스크립트엔 두 배열을 JSON으로 넣는다)

- [ ] **Step 1: 실패하는 테스트**
  - `locales.test.ts` `localized-prefix-paths`: `hasLocalizedPage("/")`, `("/zutopia")`, `("/zutopia/lives/abc")`, `("/zutopia/songs?song=x")` → true; `("/guide")`, `("/zutopia-old")`, `("/info")` → false.
  - `localized-href-keeps-query-and-hash`: `localizedHref("/zutopia/songs?song=x", "ja")` → `"/ja/zutopia/songs?song=x"`, `localizedHref("/zutopia/lives/a#2026-01-15", "en")` → `"/en/zutopia/lives/a#2026-01-15"`, `localizedHref("/", "ja")` → `"/ja"`, `localizedHref("/guide", "ja")` → `"/guide"`.
  - 기존 `localized-href-only-for-translated-pages`의 기대값 중 `/zutopia`·`/`가 "번역 안 됨"으로 적혀 있으면 새 규칙으로 고친다(Ruling으로 기록).
  - `lang-redirect-script.test.ts` `redirect-prefix-keeps-query-and-hash`: path `/zutopia/lives/abc`, search `?x=1`, hash `#d`, 브라우저 `ja` → `/ja/zutopia/lives/abc?x=1#d`. `redirect-home`: path `/` → `/ja`. `redirect-skips-unlocalized`: path `/guide/abc` → 이동 없음.
- [ ] **Step 2:** `pnpm vitest run src/i18n` — 새 테스트 FAIL 확인.
- [ ] **Step 3:** 구현. 스크립트는 ES5 그대로(화살표·`startsWith` 금지 — `indexOf(prefix + "/") === 0`).
- [ ] **Step 4:** `pnpm vitest run src/i18n` PASS, `tsc` 통과.
- [ ] **Step 5:** 커밋 단계는 마지막 Task 12에서 묶어 묻는다(작업 단위별 커밋 메시지 초안을 ledger에).

### Task 2: 데이터 이름 고르기(지역·공연장·나라·사람·협업 문구)

**Files:**
- Create: `src/features/zutopia/place-names.ts`, `src/features/zutopia/people-names.ts`
- Test: `src/features/zutopia/place-names.test.ts`, `src/features/zutopia/people-names.test.ts`
- Modify: `src/features/zutopia/stats/prefectures.ts` (`en` 필드 추가: "Aomori" 등 로마자 첫 글자 대문자)

**Interfaces:**
- Produces:
  - `placeName(value: string, lang: Lang): string` — ko: 지금 화면이 쓰는 한글 표기(괄호 안 한글, 괄호 없으면 값; 기존 `splitRegion`/`venueName`/`displayVenue` 결과와 같게). ja·en: 괄호 앞 원문; 괄호 없고 한글이면 `KOREAN_PLACE_NAMES[value][lang]`, 표에 없으면 값.
  - `KOREAN_PLACE_NAMES: Record<string, { ja: string; en: string }>` — 서울(ソウル/Seoul), 인천(仁川/Incheon), 방콕(バンコク/Bangkok), 싱가포르(シンガポール/Singapore), 고려대학교 화정체육관(高麗大学校 化汀体育館/Korea University Hwajeong Gymnasium).
  - `countryName(country: string, lang: Lang): string` — 일본·한국·대만·중국·태국·싱가포르 표(ja 日本·韓国·台湾·中国·タイ·シンガポール, en Japan·South Korea·Taiwan·China·Thailand·Singapore). ko면 값.
  - `personName(name: string, lang: Lang): string` — ko면 값, ja·en은 `PEOPLE_ORIGINAL[name] ?? name` (원어 한 벌, 두 언어 같게).
  - `PEOPLE_ORIGINAL` — DB 편곡자 17명 + 감독 "야스다 겐쇼". 각 원어는 출처 확인 뒤(웹 검색: 곡 크레딧·편곡자 공식 표기). 확인 예: 100번 구토 → 100回嘔吐, 누유리 → ぬゆり, 야스다 겐쇼 → 安田現象. ZTMY·Art Neco처럼 이미 원어인 값은 넣지 않는다.
  - `collabText(text: string, lang: Lang): string` — `COLLAB_TEXT["영화 - 『Character』 타이업"] = { ja: "映画『キャラクター』タイアップ", en: "Tie-in for the film “Character”" }`, 표에 없으면 값.
- [ ] **Step 1: 실패하는 테스트**
  - `place-name-original-part`: `placeName("千葉 (치바)", "ja")` → `"千葉"`, `("幕張メッセ国際展示場 (마쿠하리 멧세 국제전시장)", "en")` → `"幕張メッセ国際展示場"`, `("Zepp Haneda", "ja")` → `"Zepp Haneda"`, `("千葉 (치바)", "ko")` → `"치바"`.
  - `place-name-korean-only-table`: `placeName("서울", "en")` → `"Seoul"`, `("고려대학교 화정체육관", "ja")` → `"高麗大学校 化汀体育館"`, `("서울", "ko")` → `"서울"`.
  - `country-name`: `countryName("한국", "ja")` → `"韓国"`, `("대만", "en")` → `"Taiwan"`, `("일본", "ko")` → `"일본"`.
  - `person-name-original`: `personName("100번 구토", "ja")` → `"100回嘔吐"`, `personName("100번 구토", "ko")` → `"100번 구토"`, `personName("Waboku", "en")` → `"Waboku"`, `personName("없는 이름", "ja")` → `"없는 이름"`.
  - `collab-text`: 위 표 값, 영어 협업 문구는 그대로.
- [ ] **Step 2:** FAIL 확인 → **Step 3:** 구현(원어 이름 조사 포함, 출처를 ledger에 한 줄씩) → **Step 4:** PASS.

### Task 3: 날짜·숫자 꼴

**Files:**
- Create: `src/i18n/format.ts`, Test: `src/i18n/format.test.ts`
- Modify: `src/features/zutopia/lives/data.ts` (`formatLiveDate` 호출부는 Task 8에서 바꾼다 — 여기선 함수만)

**Interfaces:**
- Produces:
  - `formatLongDate(iso: string, lang: Lang): string` — ko `2026년 9월 5일`(기존 `formatLiveDate`와 같은 결과), ja `2026年9月5日`, en `Sep 5, 2026`.
  - `formatLongDateRange(start: string, end: string | null, lang: Lang): string` — 같은 날·null이면 하루, 아니면 ko `A ~ B`, ja `A〜B`, en `A – B`(기존 ko 결과와 같게).
  - `formatWeekdayShort(iso: string, lang: Lang): string` — ko `금`, ja `金`, en `Fri` (1단계 사전 `attendance.weekdays`를 공용 `common.weekdays`로 옮겨 같이 쓴다).
  - `formatMonthDayWithWeekday(iso: string, lang: Lang): string` — ko `1/15(금)`, ja `1/15(金)`, en `Fri, Jan 15`(투어 공연표 `datesLabel` 대체).
- [ ] **Step 1:** 테스트 `long-date-by-lang`, `long-date-range-by-lang`, `weekday-short-by-lang`, `month-day-with-weekday` — 위 값 그대로. `formatLongDate("2026-09-05","ko") === formatLiveDate("2026-09-05")`도 단언.
- [ ] **Step 2–4:** FAIL → 구현 → PASS.

### Task 4: 페이지 골격 — 공용 페이지 컴포넌트와 `[lang]` 라우트

**Files:**
- Create(공용 서버 컴포넌트 + 메타데이터 함수, 본문은 지금 page.tsx에서 그대로 옮김):
  - `src/features/home/HomePage.tsx` — `HomePage({ lang })`, `homeMetadata(lang)`
  - `src/features/zutopia/ZutopiaHubPage.tsx` — `ZutopiaHubPage({ lang })`, `zutopiaHubMetadata(lang)`
  - `src/features/zutopia/song-db/SongsPage.tsx`, `AlbumsPage.tsx`; `src/features/zutopia/timeline/TimelinePage.tsx`; `src/features/zutopia/stats/StatsPage.tsx`; `src/features/zutopia/quiz/QuizPage.tsx` — 각 `XPage({ lang })`, `xMetadata(lang)`
  - `src/features/zutopia/lives/LiveCategoryPage.tsx` — `LiveCategoryPage({ lang, categorySlug })`, `categoryMetadata(lang, slug)`; `src/features/zutopia/lives/LiveDetailPage.tsx` — `LiveDetailPage({ lang, categorySlug, slug })`, `liveDetailMetadata(lang, categorySlug, slug)`
  - `src/app/[lang]/page.tsx`, `src/app/[lang]/zutopia/page.tsx`, `src/app/[lang]/zutopia/{songs,albums,timeline,stats,quiz}/page.tsx`, `src/app/[lang]/zutopia/[category]/layout.tsx`·`page.tsx`, `src/app/[lang]/zutopia/[category]/[slug]/page.tsx`
- Modify: 해당 `src/app/(pages)/...` page·layout 파일(공용 컴포넌트를 `lang="ko"`로 부르게), `src/lib/seo.ts`
- Test: `src/lib/seo.test.ts`(없으면 생성)

**Interfaces:**
- Produces:
  - `pageAlternates(path: string, lang: Lang = "ko")` — `{ canonical: langSwitchHref(path, lang), languages: { ko: path, ja: "/ja…", en: "/en…", "x-default": path }, types: FEED_ALTERNATE_TYPES }`. 1단계 `attendanceMetadata`도 이 함수로 바꾼다.
  - 공용 페이지 컴포넌트는 `lang: Lang`을 받아 아래 Task들이 쓸 수 있게 자식에게 넘긴다(클라이언트 자식은 `useI18n()`으로 받으므로 prop 불필요).
  - `[lang]` 페이지의 `generateStaticParams`: 상위 `[lang]` 레이아웃이 ja·en을 주므로 `[category]`·`[slug]`는 한국어와 같은 목록만 반환(문서 확인 — 부모 params와 곱해지는지 Next 16 문서로 확인, 아니면 `lang` 포함 목록 반환). `dynamicParams = false`.
- [ ] **Step 1:** 실패하는 테스트 `page-alternates-languages`: `pageAlternates("/zutopia/stats", "ja")` → canonical `/ja/zutopia/stats`, languages `{ ko: "/zutopia/stats", ja: "/ja/zutopia/stats", en: "/en/zutopia/stats", "x-default": "/zutopia/stats" }`; `pageAlternates("/", "en").canonical` → `"/en"`.
- [ ] **Step 2–4:** FAIL → 구현 → PASS.
- [ ] **Step 5:** 라우트 추가 후 `pnpm exec next typegen && pnpm exec tsc --noEmit`, `rm -rf .next/cache/fetch-cache && pnpm build` — 결과에 `out/ja/index.html`, `out/ja/zutopia/stats.html`, `out/en/zutopia/lives/<slug>.html`(상세 수 = 한국어와 같음)이 있는지 `ls`/`find | wc -l`로 확인. 이 시점엔 본문이 한국어여도 된다.

### Task 5: 사이트맵

**Files:**
- Modify: `src/app/sitemap.ts`
- Create: `src/app/sitemap-entries.ts`(순수 함수), Test: `src/app/sitemap-entries.test.ts`

**Interfaces:**
- Produces: `withLanguageAlternates(entry: { url: string; ... }, path: string): MetadataRoute.Sitemap` — `hasLocalizedPage(path)`면 `[한국어 항목 + alternates.languages(ko·ja·en 전체 URL)], ja 항목, en 항목`(ja·en 항목도 같은 alternates·lastModified·changeFrequency, priority는 한국어와 같게), 아니면 `[entry]`.
- [ ] **Step 1:** 테스트 `sitemap-lang-alternates`: `/zutopia/stats` → 3개, 둘째 url `${SITE_URL}/ja/zutopia/stats`, 각 `alternates.languages.en === ${SITE_URL}/en/zutopia/stats`. `sitemap-unlocalized-single`: `/guide` → 1개, alternates 없음.
- [ ] **Step 2–4:** FAIL → 구현(sitemap.ts의 static·zutopia 항목에 적용) → PASS. Next 16 sitemap의 `alternates.languages` 형식은 문서(`03-api-reference/03-file-conventions/01-metadata/sitemap.md`)로 확인.

### Task 6: ZUTOPIA 첫 화면·공용 컴포넌트·검색

**Files:**
- Modify: `src/i18n/dictionaries/{ko,ja,en}.ts` (`zutopia` 묶음: 허브 카드 이름·설명·요약 문구, `ENTRY_TYPE_LABEL`, 정렬·필터 이름, 검색 문구)
- Modify: `src/features/zutopia/ZutopiaHubPage.tsx`, `components/{ZutopiaHubCard,SortFilterBar,FilterToolbar,ZutopiaScrollArea}.tsx`, `types.ts`(`ENTRY_TYPE_LABEL`·`summarizeEntryTypes` → 사전 인자), `registry.ts`(label·description → 사전 키), `search/components/{ZutopiaSearch,ZutopiaSearchDialog,SearchResults,SearchField}.tsx`, `search/types.ts`·`search/data.ts`(공연 항목에 원제 `title`을 더해 화면이 언어로 고르게)
- Test: `src/features/zutopia/types.test.ts`(있으면 추가), `src/features/zutopia/search/search.test.ts`

**Interfaces:**
- Consumes: Task 1~4.
- Produces: `summarizeEntryTypes(entries, t: ZutopiaDictionary)`, `entryTypeLabel(type, t)`, `searchLiveTitle(live: SearchLive, lang): string`(ja `title`, en `titleEn ?? title`, ko 지금 `name`).
- [ ] **Step 1:** 테스트 `summarize-entry-types-by-lang`(ja 사전으로 "ツアー 13 · 公演 42" 꼴 — 정확한 꼴은 사전 값으로 단언), `search-live-title-by-lang`.
- [ ] **Step 2–4:** FAIL → 사전·컴포넌트 이동 → PASS. 한국어 기존 테스트 그대로 통과.
- [ ] **Step 5:** 한글 검사 대상에 이 파일들을 더하고(Task 12 규칙대로 미리) `pnpm vitest run src/i18n` 통과.

### Task 7: 곡·앨범(song-db)

**Files:**
- Modify: 사전(`songs` 묶음), `song-db/components/{SongListView,SongDetailPanel,AlbumListView,AlbumDetailPanel,SongDbDrawer,SongBadges,DrawerCloseButton}.tsx`, `song-db/{labels,sort,song-album-grouping}.ts`, `SongsPage.tsx`·`AlbumsPage.tsx`
- Test: `song-db/song-album-grouping.test.ts`, `song-db/sort.test.ts` 등 해당 순수 모듈 테스트

**Interfaces:**
- Consumes: Task 2 `personName`·`collabText`, Task 3 `formatLongDate`.
- Produces: 앨범 종류 이름·정렬 이름·묶기 이름을 사전으로(`ALBUM_TYPE_SHORT_LABEL` 등은 사전 키를 돌려주는 꼴), 곡·앨범 제목은 `setlistTitles(song, lang)`(1단계), 편곡별·감독별 묶음 제목은 `personName(name, lang)`, 협업 줄은 `collabText`.
- [ ] **Step 1:** 테스트 `group-by-arranger-uses-original-name`(ja로 묶으면 묶음 제목 `100回嘔吐`, ko는 `100번 구토`), 정렬·라벨 함수의 언어별 값 한 개씩.
- [ ] **Step 2–4:** FAIL → 구현 → PASS.

### Task 8: 공연 목록·상세

**Files:**
- Modify: 사전(`lives` 묶음), `lives/data.ts`(목록 항목·공연일에 원본 값 추가: `title`, `titleKo`, `titleEn`, `endDate`, 지역 원문 — `date`처럼 한국어로 가공한 필드는 화면이 `formatLongDate*`로 만들도록 옮긴다), `lives/components/LiveListView.tsx`, `lives/{DefaultLiveContent,DefaultTourContent,DetailHeader,Setlist,SetlistChangeLine,SongLink,TourCompare,TourDateList,TourDateNav,TourDateTicket,TourOverview,TourPoster}.tsx`, `lives/{visit,region,shows,live-days,tour-period,setlist-diff,json-ld}.ts`, `LiveCategoryPage.tsx`·`LiveDetailPage.tsx`, `types.ts`(`ZutopiaEntry`에 원본 필드)
- Test: 해당 순수 모듈 테스트(`json-ld.test.ts`, `visit.test.ts`, `shows.test.ts`, `region.test.ts`, `tour-period.test.ts` 등)

**Interfaces:**
- Consumes: Task 2 `placeName`·`countryName`, Task 3 날짜 함수.
- Produces: `liveEntryTitle(entry, lang)`·`liveEntryDate(entry, lang)`(목록 카드), `buildPastLiveJsonLd(live, pageUrl, lang)`(설명 문장·`inLanguage`), 상세 메타 description 언어별, 커버곡은 ja·en에서 `title` + `original_artist`(ko는 지금처럼 한글 제목).
- [ ] **Step 1:** 테스트 `live-entry-title-and-date-by-lang`, `json-ld-description-by-lang`, `visit-label-by-lang`(내한 몇 번째 꼴), 지역 표기는 `placeName`.
- [ ] **Step 2–4:** FAIL → 구현 → PASS. 검색(`search/data.ts`)·사이트맵이 쓰는 `ZutopiaEntry` 필드가 바뀌면 그쪽 테스트도 통과.

### Task 9: 통계

**Files:**
- Modify: 사전(`stats` 묶음: 구역 이름, 기록 id별 `title`·`description`·`detail`·`columns`, 값 꼴 `times(n)`·`days(n)`·`percent`·`aboutYears`·설명 문장 함수, 요약 칸), `stats/compute.ts`, `stats/prefectures.ts` 사용부, `stats/components/{StatsView,MyStats}.tsx`, `stats/table-sort.ts`, `StatsPage.tsx`
- Create: `src/app/[lang]/zutopia/stats.json/route.ts`
- Test: `stats/compute.test.ts`, `stats/table-sort.test.ts`

**Interfaces:**
- Produces:
  - `buildStatSections(input, text: StatsText = getDictionary("ko").stats)`, `buildStatSummary(input, text = …)`, `StatsText = Dictionary["stats"]`. 이름 고르기에 언어가 필요하므로 `text`와 함께 `lang`도 받는다: `buildStatSections(input, lang: Lang = "ko")` 꼴이 더 단순하면 그쪽(Ruling 기록).
  - 곡·앨범·공연 이름(`songRow`·`unitName`·`tourRow` 등)은 언어로 고른다: ko 지금 그대로(한글 제목 크게, 원제 작게), ja 원제 크게·영어 작게, en 영어 크게·원제 작게. 도시·공연장·나라는 Task 2.
  - `statsJsonPath(lang): string` — ko `/zutopia/stats.json`, ja `/ja/zutopia/stats.json`; `StatsView`가 페이지 언어로 받는다.
- [ ] **Step 1:** 테스트
  - 기존 한국어 테스트는 그대로 통과해야 한다(기본값 ko).
  - `stats-text-by-lang`: 같은 입력을 ja로 → `record(sections, "song-most-played").title === ja.stats.records["song-most-played"].title`, 첫 칸이 ja `times(3)` 값, 1위 `name`이 원제.
  - `stats-place-names-by-lang`: 도시 기록 ja 1위 이름이 원문(`東京`), 나라 기록 en 이름 `South Korea`.
  - `prefecture-tile-by-lang`: en 요약 칸 미방문 목록이 `Aomori`부터.
  - `stats-json-path-by-lang`.
- [ ] **Step 2–4:** FAIL → 구현(문구를 사전으로 옮길 때 한국어 문장은 한 글자도 바꾸지 않는다) → PASS.

### Task 10: 연혁·퀴즈

**Files:**
- Modify: 사전(`timeline`·`quiz` 묶음), `timeline/{events,buckets,zoom}.ts`(`LIVE_GROUP_LABEL` 등 → 사전 키), `timeline/components/*.tsx`(한글 있는 파일 전부: TimelineView, summary-cards, kind-style, VerticalTimeline, HorizontalTimeline, parts, YearView, TimelineScrollbar), `quiz/data.ts`(`QUIZ_LEVELS` 이름 → 사전, `MOCK_EXAM_AUTHOR`는 사람 이름이라 그대로 — 한글 검사 예외), `quiz/components/*.tsx`, `TimelinePage.tsx`·`QuizPage.tsx`
- Test: `timeline/buckets.test.ts`, `timeline/zoom.test.ts`, `timeline/events.test.ts`

**Interfaces:**
- Produces: 연혁 이벤트 제목은 언어로 고름(곡·앨범·공연 제목 규칙), 버킷·확대 단계 이름은 사전 키.
- [ ] **Step 1:** 테스트 `timeline-labels-by-lang`(버킷 라벨 하나, 공연 묶음 이름 하나), `quiz-level-names-by-lang`.
- [ ] **Step 2–4:** FAIL → 구현 → PASS.

### Task 11: 메인

**Files:**
- Modify: 사전(`home` 묶음), `src/features/home/components/*.tsx`(Header, HomeScreen, MoonPhase, Countdown, NextEventCard, ConcertQuickPanel, ConcertQuickPanelDialog, PracticeShortcuts, MainNavLink), `src/features/home/lib/quick-panel-summary.ts`(문구 → 사전 인자), `src/data/event.ts`(`Event`에 `ja`·`en` 표시값: `tourName`·`place`·`placeDesc`·`dateDisplay`), `src/data/tour-performances.ts`(`venueOriginal`·`prefOriginal` 추가, `datesLabel`은 `formatMonthDayWithWeekday`로 대체), `HomePage.tsx`(연습 바로가기 곡 이름: ja·en `title.jp`)
- Test: `src/features/home/lib/quick-panel-summary.test.ts`, `event-countdown.test.ts`, 새 `src/data/tour-performances.test.ts`

**Interfaces:**
- Consumes: Task 3 날짜 함수.
- Produces: `getQuickPanelSummary(..., text: HomeDictionary["quickPanel"], lang)`, `eventText(event, lang)`(표시값 고르기), 공연표 원어 이름(공식 투어 페이지로 확인한 표기).
- [ ] **Step 1:** 테스트 — 기존 한국어 기대값 그대로 + `quick-panel-summary-by-lang`(ja로 "다음 공연" 문구가 사전 값), `tour-performances-have-original-names`(모든 항목 `venueOriginal`·`prefOriginal` 비어 있지 않음), `event-text-by-lang`.
- [ ] **Step 2–4:** FAIL → 구현 → PASS.

### Task 12: 한글 검사 확장·문서·최종 확인

**Files:**
- Modify: `src/i18n/no-hangul-in-scope.test.ts`, `docs/CONVENTIONS.md`("다국어" 절: 범위 규칙 접두어, 새 ZUTOPIA 페이지는 언어판 함께, 이름 표 위치), `docs/STACK.md`(필요하면), `README.md`(로그)

**Interfaces:**
- 검사 범위: 지금 범위 + `src/features/home/**`, `src/features/zutopia/**`(테스트 제외), `src/app/[lang]/**`, 위 Task의 공용 페이지 컴포넌트.
- 예외(이유와 함께): 1단계 예외 3개, `place-names.ts`·`people-names.ts`(한글 → 원어 표의 키), `stats/prefectures.ts`(한국어 이름), `quiz/data.ts`의 `MOCK_EXAM_AUTHOR`가 든 파일(사람 이름), 빌드 중 DB 오류 메시지만 한글인 `*/data.ts`(화면에 안 나감 — 파일별로 적고, 화면용 글자가 남은 data.ts는 예외로 두지 않는다).
- [ ] **Step 1:** 검사 대상을 넓히고 실행 — 남은 한글이 있으면 해당 Task로 돌아가 사전으로 옮긴다(예외 추가로 덮지 않는다).
- [ ] **Step 2:** 전체 검사: `pnpm vitest run`, `tsc`, `eslint src`, `rm -rf .next/cache/fetch-cache && pnpm build`.
- [ ] **Step 3:** 빌드 결과 확인
  - `out/ja/index.html`·`out/ja/zutopia/*.html`·`out/en/zutopia/lives/*.html`의 `lang` 속성과 `<title>`.
  - 보이는 글자에 남은 한글 훑기(스크립트로 `out/ja`·`out/en` HTML의 텍스트 노드·`alt`·`title`·`aria-label`에서 한글 추출 → 남은 것이 설계 기준 4번(긴 자유 글: 세트리스트 버전 메모 등)과 RSS 링크 제목뿐인지).
  - 한국어 결과 불변: 작업 전 커밋으로 만든 `out/index.html`·`out/zutopia/stats.html`과 텍스트 비교(스크립트 태그·빌드 해시 제외) — 다르면 원인 확인.
  - `out/sitemap.xml`에 ja·en 주소와 hreflang 묶음.
- [ ] **Step 4:** 최종 리뷰(신선한 리뷰어) → Critical/Important 한 번에 수정 → 사용자에게 커밋 묶음 승인 요청.
