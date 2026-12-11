# 라이브 영수증 이미지 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 참전 기록 이미지 만들기에 두 번째 형식 "영수증"(EN/한국어/日本語)을 더한다.

**Architecture:** 영수증 내용은 순수 함수 `buildReceipt`가 언어별 문자열까지 정해 돌려주고,
`ReceiptImage`가 그것을 그린다. 지금 ImageMaker 흐름(화면 밖 포털 → `html-to-image` toBlob →
`buildFontEmbedCss`)을 그대로 쓰되, 캡처 크기를 형식별로 바꾼다. 픽셀 글꼴은 unicode-range
조각 woff2로 미리 만들어 두어, font-embed가 쓰인 조각만 넣는다.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, html-to-image, subset-font(기존),
harfbuzzjs(새 devDependency, 개발자 PC에서 한 번 쓰는 스크립트용), vitest(node 환경).

**Spec:** `docs/superpowers/specs/2026-12-11-live-receipt-image-design.md`

## Global Constraints

- 답·커밋 메시지는 한국어. 커밋은 작업 단위마다 한 문장. **커밋 전에 사용자 확인**("전체 진행" 같은 명시적 일괄 승인 없이는 스스로 커밋하지 않는다). 푸시하지 않는다.
- 기능 커밋에는 README 로그 bullet(`### 26.12.11` 아래)과 `docs/CONVENTIONS.md` 변경을 같은 커밋에 넣는다.
- 브라우저로 확인하지 않는다(사용자 요청 없이는). 검증은 vitest · `tsc --noEmit` · eslint · prettier · `pnpm build`.
- 색: 종이 `#fff`, 글자 `#1d1b22`, 포인트 보라 `#6f2add`, 보조 회색 `#8a8794`.
- 제목 `MIDNIGHT LIVE RECEIPT`, ⑤의 `成仏`/`成仏待ち`, ①⑦ 즛토마요 문자 줄, 값 `PRICELESS`는 모든 언어에서 그대로.
- 언어 기본값 EN. 형식 기본값은 마지막에 고른 것, 처음엔 정사각형.
- ZTMY_MOJI 글꼴 파일(.otf 등)은 저장소·사이트에 절대 넣지 않는다. 변환된 path 데이터만.
- UI: 글자 text-sm 이상, `rounded-control`·`rounded-card` 토큰, 알약·그라데이션 버튼·강조 막대 없음.
- 저장 해상도 배율은 지금 `SHARE_PIXEL_RATIO`(2) 그대로.

## Review Focus

1. 체크가 1개뿐(하루짜리 공연 하나) — 품목 1줄, 마지막 날 생략, FIRST → LAST `0 DAYS`, 들은 곡 0곡이어도 깨지지 않음 → Task 3 테스트 `single-unit`.
2. 같은 날 두 회차(`showNumber`)를 모두 체크 — LIVES 2, 품목 ×2, 마지막 날은 같은 날이라 생략 → Task 3 테스트 `two-shows-same-day`.
3. 영어·한국어 제목이 비었거나 공백·줄바꿈이 붙은 값(`title_ko`에 `\n`이 붙은 행이 실제로 있음) — 원제로 대체, 앞뒤 공백 제거 → Task 3 테스트 `title-fallback-trim`.
4. 지역표에 없는 새 region 값 / 괄호 없는 한글 값 — EN은 원문 그대로, 日本語는 원문, 한국어는 city → Task 3 테스트 `region-unknown`.
5. 품목이 아주 많음(25개 이상)·아주 긴 제목 — 잘리지 않고 이미지 높이가 늘어남. 캡처 높이를 노드 실제 높이로 재므로 `ReceiptImage`에 고정 높이·`overflow: hidden`·`nowrap`을 쓰지 않는다 → Task 5 검토 항목, Task 6 캡처 코드에서 `node.offsetHeight` 사용.

---

### Task 1: 영어 공연명 검수 (사용자 확인에서 멈춤)

**Files:**

- Create: `supabase/migrations/20261211xxxxxx_fix_live_title_en.sql`(확인된 것이 있을 때만)

**Interfaces:**

- Consumes: 없음
- Produces: 고쳐진 `tours.title_en` / `lives.title_en` 데이터(코드 인터페이스 없음)

- [ ] **Step 1: 의심 목록 만들기**

Supabase(`cngdcfxkjmdpautowshw`)에서 `select 'tour', id, title, title_en from tours union all select 'live', id, title, title_en from lives where tour_id is null`. 기준: 공식 영어 표기가 있으면 그것(zutomayo.net 영어 페이지·공식 X), 없으면 **명백한 오류만**(다른 공연 부제가 붙음, 원제에 있는 부제가 빠짐, 같은 공식 낱말의 표기가 공연마다 다름). 번역 취향은 고치지 않는다. 이미 보인 후보:

- `特別公演 オモテ EXPO 2025` — 다른 투어(やきやきヤンキーツア 続)의 부제가 붙어 있음
- `Z FACTORY 「鷹は飢えても踊り忘れず」` — `ZUTOMAYO FACTORY`로 원제 부제가 빠짐
- `会員限定 …『コズミックどろ団子ツアー』`(Dorodango) vs `活動5年プレミアム 『元素どろ団子TOUR』`(Mud Dumpling) — 같은 낱말 표기 불일치
- `東名阪ツアー 「1st LIVE〜まだまだ偽りでありんす。〜」` vs 투어 밖 `1st LIVE 〜まだ偽りでありんす。〜` — 영어가 거의 같아 구분 안 됨

- [ ] **Step 2: 사용자에게 목록(현재 값 → 제안 값, 근거)을 보여 주고 멈춘다**

확인받기 전에는 Step 3으로 가지 않는다. 다른 Task(2~6)는 이 확인과 상관없이 진행해도 된다.

- [ ] **Step 3: 확인된 것만 마이그레이션 SQL로 적용**

`update tours set title_en = '…' where id = '…';` 형식, id로 지정. `pnpm exec supabase`가 아닌 Supabase MCP `apply_migration`으로 적용하고 같은 SQL을 `supabase/migrations/`에 남긴다. 적용 뒤 `rm -rf .next/cache/fetch-cache`.

- [ ] **Step 4: 커밋(사용자 확인 후)** — `fix: 영어 공연명 오류 n건 수정(영수증 EN 모드용)`

---

### Task 2: 공연일에 영어 제목·지역 원문 싣기, 페이지가 곡별 첫 공연일 넘기기

**Files:**

- Modify: `src/features/zutopia/live-history/types.ts`(`LiveUnit`, `RawLive`, `RawTour`)
- Modify: `src/features/zutopia/live-history/data.ts:61,66`(select에 `title_en`)
- Modify: `src/features/zutopia/live-history/units.ts`(`buildAllUnits`의 `base` 객체)
- Modify: `src/app/(pages)/zutopia/attendance/page.tsx`
- Modify: `src/features/zutopia/attendance/components/AttendanceView.tsx`(props만 — 사용은 Task 6)
- Test: `src/features/zutopia/live-history/units.test.ts`

**Interfaces:**

- Produces:
  - `LiveUnit.titleEn?: string | null` — 투어 공연일이면 `tours.title_en`, 아니면 `lives.title_en`
  - `LiveUnit.regionOriginal?: string | null` — `splitRegion(live.region).original`(괄호 없는 값이면 null)
  - `RawLive.title_en?: string | null`, `RawTour.title_en?: string | null`
  - `AttendanceView` prop `firstUnitIds: Readonly<Record<string, string>>`(원곡 id → `statsBySongId[id].firstUnitId`)

- [ ] **Step 1: 실패하는 테스트** — `units.test.ts`에 `"titleEn은 투어면 투어 영어 제목, 아니면 공연 영어 제목"`과 `"regionOriginal은 괄호 앞 원문, 괄호 없는 값이면 null"`: 투어 `title_en: "Tour EN"` → 그 투어 공연일 `titleEn === "Tour EN"`; 투어 밖 공연 `title_en: "Live EN"` → `"Live EN"`; region `"大阪 (오사카)"` → `regionOriginal === "大阪"`, `city === "오사카"`; region `"서울"` → `regionOriginal === null`, `city === "서울"`.
- [ ] **Step 2: 실행해서 실패 확인** — `pnpm vitest run src/features/zutopia/live-history/units.test.ts` → 새 두 테스트 FAIL
- [ ] **Step 3: 구현** — 타입에 optional 필드 추가(기존 테스트 fixture를 안 고쳐도 되게), select 두 곳에 `title_en`, `base`에 `titleEn: tour ? (tour.title_en ?? null) : (live.title_en ?? null)`, `regionOriginal: splitRegion(live.region).original`. `toClientUnit`은 두 필드를 그대로 넘긴다(StatOnly 아님). 페이지는 `firstUnitIds={Object.fromEntries(Object.entries(history.statsBySongId).map(([id, s]) => [id, s.firstUnitId]))}`를 넘기고, `AttendanceView`는 prop만 받는다.
- [ ] **Step 4: 통과 확인** — 같은 명령 PASS, `pnpm exec tsc --noEmit` 오류 없음
- [ ] **Step 5: 커밋하지 않는다** — Task 6과 한 기능 커밋으로 묶는다(작업 단위 = 영수증 기능).

---

### Task 3: 영수증 집계 순수 함수 + 언어별 문구·지역표

**Files:**

- Create: `src/features/zutopia/attendance/share/receipt/receipt-data.ts`
- Create: `src/features/zutopia/attendance/share/receipt/receipt-labels.ts`
- Create: `src/features/zutopia/attendance/share/receipt/receipt-regions.ts`
- Test: `src/features/zutopia/attendance/share/receipt/receipt-data.test.ts`

**Interfaces:**

- Consumes: Task 2의 `LiveUnit.titleEn`·`regionOriginal`, `AttendanceSummary`(summarize.ts), `encodeAttendance`(share-code.ts), `diffDays`(`@/lib/ymd`)
- Produces:

```ts
export type ReceiptLang = "en" | "ko" | "ja";

export interface ReceiptItem {
  key: string; // tourId ?? liveId
  firstDate: string; // "YY.MM.DD"
  lastDate: string | null; // "YY.MM.DD", 체크한 날짜가 하루뿐이면 null
  title: string;
  count: number; // 이 품목에서 체크한 공연일 수(회차 따로)
  regions: string[]; // 날짜순, 중복 없음, 언어별 표기
}

export interface Receipt {
  no: string; // 6자리
  lives: number; // = summary.attendedCount
  oneMan: number; // type === "CONCERT"
  fesEvent: number; // 그 밖(FESTIVAL·EVENT)
  regions: number; // 원문(regionOriginal ?? city) 기준 중복 제거
  items: ReceiptItem[]; // firstDate 오름차순, 같으면 title
  songsHeard: number; // Σ summary.heard[].count
  firstPlayed: number; // firstUnitIds[song.id]가 체크한 공연일인 들은 곡 수
  mostHeard: { title: string; count: number }[]; // summary.heard 앞 5곡
  firstLive: string | null; // "YYYY.MM.DD"
  lastLive: string | null;
  days: number; // diffDays(period.from, period.to), 체크 없으면 0
  paid: number; // summary.heard 중 !collab
  balanceDue: number; // summary.unheard.length
}

export function buildReceipt(input: {
  units: LiveUnit[]; // 클라이언트 전체 공연일
  attended: ReadonlySet<string>;
  summary: AttendanceSummary;
  firstUnitIds: Readonly<Record<string, string>>;
  lang: ReceiptLang;
}): Receipt;

export function receiptNo(shareCode: string): string; // FNV-1a 32bit % 1_000_000, padStart(6,"0")
export function barcodeBars(seed: string, count?: number): number[]; // 막대 폭 1~3, 기본 48개, 같은 seed면 같은 결과
export function pickTitle(
  t: { title: string; titleKo?: string | null; titleEn?: string | null },
  lang: ReceiptLang,
): string;
export function regionLabel(
  unit: Pick<LiveUnit, "city" | "regionOriginal">,
  lang: ReceiptLang,
): string;
export function formatIssuedAt(date: Date): string; // "YYYY.MM.DD HH:mm" 로컬
```

`receipt-labels.ts`: `export const RECEIPT_LABELS: Record<ReceiptLang, ReceiptLabels>` — 값은 아래 표 그대로.

| 키          | en                           | ko                      | ja                           |
| ----------- | ---------------------------- | ----------------------- | ---------------------------- |
| no          | NO.                          | NO.                     | NO.                          |
| name        | NAME                         | 이름                    | NAME                         |
| lives       | LIVES                        | 공연                    | ライブ                       |
| oneMan      | ONE-MAN                      | 원맨                    | ワンマン                     |
| fesEvent    | FES / EVENT                  | 페스 / 이벤트           | フェス / イベント            |
| regions     | REGIONS                      | 지역                    | 地域                         |
| songsHeard  | SONGS HEARD                  | 들은 곡 (누적)          | 聴いた曲 (延べ)              |
| firstPlayed | FIRST PLAYED LIVE            | 라이브 첫 공개          | ライブ初披露                 |
| mostHeard   | MOST HEARD                   | 많이 들은 곡            | よく聴いた曲                 |
| firstLive   | FIRST LIVE                   | 첫 공연                 | 初参戦                       |
| lastLive    | LAST LIVE                    | 마지막 공연             | 最終参戦                     |
| firstToLast | FIRST → LAST                 | 첫 공연 → 마지막        | 初参戦 → 最終                |
| days        | DAYS                         | 일                      | 日                           |
| songs       | SONGS                        | 곡                      | 曲                           |
| paid        | PAID 成仏                    | 결제 成仏               | お支払い 成仏                |
| balanceDue  | BALANCE DUE 成仏待ち         | 미결제 成仏待ち         | 未払い 成仏待ち              |
| total       | TOTAL                        | 합계                    | 合計                         |
| seeYou      | see you at the next midnight | 다음 한밤중에 또 만나요 | 次の真夜中でまた会いましょう |

`receipt-regions.ts`: `export const REGION_NAMES: Record<string, { en: string; ja?: string }>` — 키는 원문(괄호 앞) 또는 괄호 없는 한글 값. 日本語는 원문을 그대로 쓰므로 `ja`는 한글 값 4개에만.
東京 TOKYO · 神奈川 KANAGAWA · 千葉 CHIBA · 埼玉 SAITAMA · 茨城 IBARAKI · 栃木 TOCHIGI · 群馬 GUNMA · 山梨 YAMANASHI · 長野 NAGANO · 新潟 NIIGATA · 静岡 SHIZUOKA · 愛知 AICHI · 岐阜 GIFU · 石川 ISHIKAWA · 福井 FUKUI · 大阪 OSAKA · 京都 KYOTO · 兵庫 HYOGO · 奈良 NARA · 岡山 OKAYAMA · 広島 HIROSHIMA · 山口 YAMAGUCHI · 鳥取 TOTTORI · 香川 KAGAWA · 愛媛 EHIME · 高知 KOCHI · 福岡 FUKUOKA · 長崎 NAGASAKI · 熊本 KUMAMOTO · 大分 OITA · 宮崎 MIYAZAKI · 鹿児島 KAGOSHIMA · 沖縄 OKINAWA · 北海道 HOKKAIDO · 宮城 MIYAGI · 岩手 IWATE · 秋田 AKITA · 山形 YAMAGATA · 上海 SHANGHAI · 南宁 NANNING · 新北 NEW TAIPEI · 臺中 TAICHUNG · 香港 HONG KONG · 서울 SEOUL/ソウル · 인천 INCHEON/仁川 · 방콕 BANGKOK/バンコク · 싱가포르 SINGAPORE/シンガポール

규칙(`regionLabel`): ko → `city`. ja → `regionOriginal ?? REGION_NAMES[city]?.ja ?? city`. en → `REGION_NAMES[regionOriginal ?? city]?.en ?? (regionOriginal ?? city)`.
규칙(`pickTitle`): en → `titleEn`, ko → `titleKo`, ja → `title`; 고른 값을 trim해서 비면 `title.trim()`.

- [ ] **Step 1: 실패하는 테스트 작성** — fixture는 `LiveUnit`을 만드는 작은 `unit({...})` 도우미(필수 필드 기본값). 테스트:
  - `groups-tour-and-live`: 투어 T의 공연일 3개(서로 다른 날, 지역 2곳) + 투어 밖 공연 L 하루 → `items.length === 2`, T 품목 `count 3`, `firstDate`/`lastDate` `"YY.MM.DD"`, `regions` 날짜순 2개, L 품목 `lastDate === null`, 순서는 firstDate 오름차순.
  - `counts-type-and-regions`: CONCERT 2 · FESTIVAL 1 · EVENT 1 → `oneMan 2`, `fesEvent 2`; 같은 원문 지역 두 번은 `regions` 1로.
  - `single-unit`: 체크 1개, 곡 0곡 → `items.length 1`, `lastDate null`, `days 0`, `songsHeard 0`, `mostHeard []`, `firstPlayed 0`.
  - `two-shows-same-day`: 같은 liveId·같은 날 `showNumber` 1·2 체크 → `lives 2`, 품목 `count 2`, `lastDate null`.
  - `title-fallback-trim`: en에서 `titleEn` null → 원제, `titleKo: "제목\n"` → ko `"제목"`, `titleEn: "  "` → 원제.
  - `region-unknown`: `regionOriginal: "札幌"`(표에 없음) → en `"札幌"`; `city: "서울", regionOriginal: null` → en `"SEOUL"`, ja `"ソウル"`, ko `"서울"`.
  - `songs-heard-and-first-played`: heard 2곡(count 3, 1) → `songsHeard 4`; `firstUnitIds`가 한 곡만 체크한 공연일을 가리킴 → `firstPlayed 1`.
  - `paid-excludes-collab`: heard 중 collab 1곡 → `paid`에서 빠짐, `balanceDue === summary.unheard.length`.
  - `receipt-no-stable`: `receiptNo("ZT1abc")` 두 번 같음, `/^\d{6}$/`, 다른 코드면 (이 두 예시에서) 다름.
  - `barcode-stable`: `barcodeBars("041728")` 길이 48, 모두 1~3, 두 번 같음.
  - `format-issued-at`: `formatIssuedAt(new Date(2026, 11, 11, 21, 4))` → `"2026.12.11 21:04"`.
- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/features/zutopia/attendance/share/receipt` → 모듈 없음 FAIL
- [ ] **Step 3: 구현** — 체크한 공연일은 `units.filter(u => attended.has(u.id))`. `no = receiptNo(encodeAttendance(units, attended))`. 날짜 `"YYYY-MM-DD"` → `"YY.MM.DD"`는 `slice(2).replaceAll("-", ".")`.
- [ ] **Step 4: 통과 확인** — 같은 명령 PASS
- [ ] **Step 5: 커밋하지 않는다**(Task 6 커밋에 포함)

---

### Task 4: 영수증 글꼴 조각, 즛토마요 문자 path, 보라 로고

**Files:**

- Create: `src/fonts/PixelMplus12-Regular.ttf`(원본: `https://github.com/itouhiro/PixelMplus/releases/download/v1.0.0/PixelMplus-20130602.zip` 안의 같은 이름 파일)
- Create: `src/fonts/Galmuri11.woff2`(원본: npm `galmuri@2.40.3`의 `dist/Galmuri11.woff2`, 패키지는 설치하지 않고 tarball에서 꺼낸다)
- Create: `src/fonts/licenses/PixelMplus-LICENSE_E.txt`, `src/fonts/licenses/Galmuri-LICENSE.txt`(각 배포본의 라이선스 파일)
- Create: `scripts/receipt-fonts.mjs`
- Create(생성물, git에 올림): `src/fonts/receipt/*.woff2`, `src/fonts/receipt/receipt-fonts.css`
- Create: `scripts/ztmy-moji-paths.mjs`
- Create(생성물, git에 올림): `src/features/zutopia/attendance/share/receipt/ztmy-moji-paths.ts`
- Create: `public/assets/logo/zutomayo-logo-jp-purple.svg`
- Modify: `package.json`(devDependencies에 `harfbuzzjs` — `pnpm add -D harfbuzzjs`)
- Test: `src/features/zutopia/attendance/share/receipt/receipt-fonts.test.ts`

**Interfaces:**

- Produces:
  - CSS 글꼴 이름 `"ReceiptPixel"`(PixelMplus12), `"ReceiptHangul"`(Galmuri11, 한글 범위만). 굵기 400 하나.
  - `src/fonts/receipt/receipt-fonts.css` — Task 5 컴포넌트가 `import "@/fonts/receipt/receipt-fonts.css"`
  - `ztmy-moji-paths.ts`: `export interface MojiLine { width: number; upem: number; ascender: number; glyphs: { x: number; d: string }[] }` 와 `export const MOJI_TITLE: MojiLine`(「ずっとまよなかでいいのに」), `export const MOJI_FAREWELL: MojiLine`(「またらいぶでおあいしましょう」). `d`는 글꼴 단위(y 위쪽이 +), 그리는 쪽이 `scale(1,-1)`.
  - 로고 파일 `/assets/logo/zutomayo-logo-jp-purple.svg`(viewBox `0 0 211 32.5`)

- [ ] **Step 1: 실패하는 테스트** — `receipt-fonts.test.ts`(node 환경, `fs`로 CSS를 읽는다):
  - `faces-have-woff2-and-range`: 모든 `@font-face`에 `font-family`가 `ReceiptPixel`·`ReceiptHangul` 중 하나, `src`에 `format("woff2")`, `unicode-range` 있음. CSS의 상대 url이 가리키는 파일이 실제로 있다.
  - `ranges-do-not-overlap-across-families`: `parseUnicodeRange`(font-embed.ts)로 읽어 `ReceiptHangul` 범위가 `ReceiptPixel` 범위와 겹치지 않음.
  - `covers-core-chars`: `"A0~→×·ずっと真夜中成仏待"` 각 글자가 `ReceiptPixel` 어느 조각에, `"들은곡"`이 `ReceiptHangul` 어느 조각에 든다.
  - `no-ztmy-moji-font-in-repo`: `git ls-files`(child_process) 결과에 `/ztmy_moji/i` 또는 `\.otf$`가 없다.
- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/features/zutopia/attendance/share/receipt/receipt-fonts.test.ts` FAIL(CSS 없음)
- [ ] **Step 3: `scripts/receipt-fonts.mjs` 작성·실행** — `subset-font`(targetFormat woff2, `preserveNameIds` [7,8,9,11,12,13,14], `glyphNames: true` — subset-fonts.mjs와 같게)와 `scripts/unicode-range.mjs`의 `toUnicodeRange`를 쓴다. 글꼴의 cmap에 있는 글자만 조각에 넣는다(harfbuzzjs `Face.collectUnicodes()` 또는 subset 후 비교 — 방법은 자유). 조각:
  - ReceiptPixel `base`: U+0000–2FFF 전부 + U+3000–30FF + U+FF00–FFEF
  - ReceiptPixel `cjk-NN`: U+3400–9FFF를 0x400(1024 코드포인트)씩, 빈 조각은 건너뜀
  - ReceiptHangul `hangul-N`: U+1100–11FF·U+3130–318F·U+AC00–D7A3를 4조각으로(음절 2794자씩 정도)
    CSS는 상대 경로 `url("./<파일>.woff2") format("woff2")`, `font-display: block`. 실행: `node scripts/receipt-fonts.mjs` → 조각 크기를 출력. 입력이 그대로면 건너뛰는 해시 로직은 넣지 않는다(손으로 한 번 돌리는 스크립트).
- [ ] **Step 4: `scripts/ztmy-moji-paths.mjs` 작성·실행** — 인자로 개발자 PC의 `ZTMY_MOJI-R.otf` 경로를 받는다(공식 배포 `https://zutomayo.net/themes/zutomayo/_assets/download/ztmy_font/ZTMY_MOJI-R.otf`, 저장소 밖에 둔다). harfbuzzjs v1 API(`new hb.Blob/Face/Font/Buffer`, `buffer.addText`, `guessSegmentProperties`, `hb.shape`, `getGlyphInfosAndPositions`, `font.glyphToPath`, `face.upem`)로 두 문구를 shape해 x 누적 위치와 path를 `ztmy-moji-paths.ts`로 쓴다(맨 위 주석: 생성 명령·원본 주소·"글꼴 파일은 저장소에 넣지 않는다"). `ascender`는 글꼴 hhea 값(얻기 어려우면 `Math.round(upem * 0.88)`). 실행: `node scripts/ztmy-moji-paths.mjs /path/to/ZTMY_MOJI-R.otf`.
- [ ] **Step 5: 로고** — 사용자 업로드 SVG(`logo_zutomayo_w_jp.svg`, 대화 첨부)를 복사하고 `.st0 { fill: #fff; }`를 `#6f2add`로, Illustrator 주석 줄 삭제.
- [ ] **Step 6: 통과 확인** — Step 2 명령 PASS. `ls -la src/fonts/receipt` 합계가 1.5MB 안쪽인지 확인(넘으면 조각 크기 보고).
- [ ] **Step 7: 커밋하지 않는다**(Task 6 커밋에 포함)

---

### Task 5: 영수증 그림 컴포넌트

**Files:**

- Create: `src/features/zutopia/attendance/share/receipt/ReceiptImage.tsx`

**Interfaces:**

- Consumes: Task 3 `Receipt`·`RECEIPT_LABELS`·`barcodeBars`·`formatIssuedAt`, Task 4 글꼴 CSS·`MOJI_TITLE`·`MOJI_FAREWELL`·로고 파일, `SHARE_PAGE_URL`(ShareImage.tsx)
- Produces:

```ts
export const RECEIPT_WIDTH = 600; // CSS px, 저장은 ×SHARE_PIXEL_RATIO = 1200px 폭
export const ReceiptImage: React.ForwardRefExoticComponent<
  {
    receipt: Receipt;
    lang: ReceiptLang;
    nickname: string; // 비면 NAME 줄을 뺀다
    createdAt: Date;
  } & React.RefAttributes<HTMLDivElement>
>;
```

- [ ] **Step 1: 구현** — 스펙 "디자인" 순서 그대로: 로고(img, 폭 260) → ① `MOJI_TITLE` 인라인 svg(보라) → ② `MIDNIGHT LIVE RECEIPT` → 점선 → NO.·발행 시각 / NAME → 점선 → LIVES(72px 보라) + `ONE-MAN n · FES / EVENT n` ··· `n REGIONS` → 점선 → 품목(보라 firstDate · 제목(줄바꿈) · `×n` / 회색 아랫줄 `regions.join(" · ")` + lastDate가 있으면 ` · ~YY.MM.DD`) → 점선 → SONGS HEARD / FIRST PLAYED LIVE → 점선 → MOST HEARD 5줄(1위 보라) → 점선 → FIRST LIVE / LAST LIVE / FIRST → LAST `n DAYS` → 점선 → PAID / BALANCE DUE(회색) / TOTAL `PRICELESS`(보라) + ⑥ 도장(보라 원 테두리 svg, 「成仏」 + `paid/(paid+balanceDue)`, `rotate(-12deg)`, TOTAL 줄 오른쪽에 absolute로 겹침) → 점선 → ⑦ `MOJI_FAREWELL` + `labels.seeYou` → 바코드(`barcodeBars(receipt.no)`, 검정 막대 div) → `SHARE_PAGE_URL`에서 `https://` 뗀 주소 → 아래 지그재그(svg polygon, 배경과 같은 흰색 톱니가 아니라 종이 아래 끝을 톱니로 자른 모양: 바깥 래퍼 투명, 종이 흰색).
  - 글꼴: 래퍼 `fontFamily: '"ReceiptPixel", "ReceiptHangul", sans-serif'`, 글자 크기는 12의 배수만(본문 24, 제목 36, LIVES 72), `lineHeight: 1.5`. 가로 여백 36.
  - 값 줄은 `display: flex; justify-content: space-between`, 제목 칸은 `flex: 1; minWidth: 0; overflowWrap: anywhere`. **고정 height·`overflow: hidden`·`white-space: nowrap` 금지**(Review Focus 5).
  - 점선은 `borderTop: 2px dashed #1d1b22`(픽셀 느낌).
  - 즛토마요 문자 svg: `viewBox={\`0 ${-line.ascender} ${line.width} ${line.upem}\`}`, 높이 36, 안에 `<g transform="scale(1,-1)">`… 글자마다 `<path transform={\`translate(${x} 0)\`} d={d} />`.
  - `import "@/fonts/receipt/receipt-fonts.css"`를 이 파일 맨 위에.
- [ ] **Step 2: 확인** — `pnpm exec tsc --noEmit`, `pnpm exec eslint src/features/zutopia/attendance/share/receipt` 오류 없음
- [ ] **Step 3: 커밋하지 않는다**(Task 6 커밋에 포함)

---

### Task 6: 저장 창에 형식·언어 토글, 형식별 캡처·결과, 문서

**Files:**

- Create: `src/features/zutopia/attendance/share/image-format.ts`
- Test: `src/features/zutopia/attendance/share/image-format.test.ts`
- Modify: `src/features/zutopia/attendance/share/ImageMaker.tsx`
- Modify: `src/features/zutopia/attendance/components/AttendanceView.tsx:306`
- Modify: `README.md`(로그 `### 26.12.11`), `docs/CONVENTIONS.md`(참전 기록·이미지 만들기 부분)

**Interfaces:**

- Consumes: Task 2 `firstUnitIds` prop, Task 3 `buildReceipt`·`ReceiptLang`, Task 5 `ReceiptImage`·`RECEIPT_WIDTH`
- Produces:

```ts
// image-format.ts
export type ImageFormat = "square" | "receipt";
export const IMAGE_FORMAT_KEY = "ztmy-sounds:attendance-image-format";
export function parseImageFormat(value: string | null): ImageFormat; // "receipt"만 receipt, 그 밖(null·이상한 값) square
export function imageFileName(format: ImageFormat): string; // square "ztmy-live-attendance.png", receipt "ztmy-live-receipt.png"

// ImageMaker props
export function ImageMaker(props: {
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
}): JSX.Element;
```

- [ ] **Step 1: 실패하는 테스트** — `image-format.test.ts`: `parseImageFormat("receipt") === "receipt"`, `parseImageFormat(null) === "square"`, `parseImageFormat("x") === "square"`; `imageFileName("receipt") === "ztmy-live-receipt.png"`, `imageFileName("square") === "ztmy-live-attendance.png"`.
- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/features/zutopia/attendance/share/image-format.test.ts` FAIL
- [ ] **Step 3: `image-format.ts` 구현** → 같은 명령 PASS
- [ ] **Step 4: ImageMaker 고치기**
  - 닉네임 입력 위에 두 칸 토글 `정사각형 / 영수증`(`aria-pressed` 버튼 둘, `rounded-control`, 기존 `SOFT_BUTTON_CLASS` 계열). 처음 값은 `parseImageFormat(localStorage.getItem(IMAGE_FORMAT_KEY))`를 마운트 뒤 effect에서 읽고, 바꿀 때 저장. 영수증이면 그 아래 세 칸 `EN / 한국어 / 日本語`(기본 `"en"`, 저장 안 함).
  - "제목: …의 ZUTOMAYO 라이브 참전 기록" 안내 줄은 정사각형일 때만. 영수증이면 `닉네임은 NAME 줄에 들어가요(비우면 생략)`.
  - `receipt = useMemo(() => buildReceipt({ units, attended, summary, firstUnitIds, lang }), …)`.
  - 포털에 형식에 따라 `ShareImage` 또는 `ReceiptImage`. 캡처: 정사각형은 지금 그대로, 영수증은 `width: RECEIPT_WIDTH, height: node.offsetHeight`. 영수증일 때는 `document.fonts.ready` 전에 `await Promise.all(["ReceiptPixel", "ReceiptHangul"].map(f => document.fonts.load(\`24px "${f}"\`, node.textContent ?? "")))`로 쓰인 조각을 확실히 받는다.
  - `ResultView`에 `format` prop: 파일 이름 `imageFileName(format)`, 미리보기는 정사각형이면 지금처럼 `aspect-square`, 영수증이면 `w-full h-auto`를 `max-h-[60vh] overflow-y-auto` 상자 안에(이미지 비율대로). 공유 문구는 그대로.
  - 오류 문구·버튼 문구는 그대로 재사용.
- [ ] **Step 5: AttendanceView 연결** — `<ImageMaker summary={summary} units={units} attended={attended} firstUnitIds={firstUnitIds} />`
- [ ] **Step 6: 문서** — README `### 26.12.11` bullet 한 줄(예: "참전 기록 이미지에 두 번째 형식 "영수증" 추가: 투어·공연별 한 줄 + ×횟수, 들은 곡·첫 공개·많이 들은 곡·成仏 정산, EN/한국어/日本語, 픽셀 글꼴(PixelMplus·Galmuri)과 즛토마요 문자 줄"), 전체 로그 summary 범위 `26.08.20 ~ 26.12.11`로. `docs/CONVENTIONS.md` 참전 기록 이미지 부분에: 영수증 형식·집계 규칙(품목 묶기·정렬, ONE-MAN=CONCERT, REGIONS=원문 기준), 글꼴 조각 생성(`node scripts/receipt-fonts.mjs`, 생성물은 git에 올림), 즛토마요 문자 path 생성(`node scripts/ztmy-moji-paths.mjs <otf>`, 글꼴 파일은 올리지 않음), 지역 영어 표에 없는 새 region은 `receipt-regions.ts`에 추가.
- [ ] **Step 7: 전체 확인**
  - `pnpm vitest run` → 모두 PASS
  - `pnpm exec tsc --noEmit` → 오류 없음
  - `pnpm exec eslint src/features/zutopia scripts` → 오류 없음
  - `pnpm exec prettier --write` (바꾼 파일들)
  - `pnpm build` → 성공(굿즈 작업 때 있던 "햄" 서브셋 경고는 기존 것, 무시)
- [ ] **Step 8: 커밋(사용자 확인 후)** — Task 2~6 전부 한 커밋: `feat: 참전 기록 이미지에 두 번째 형식 "영수증"(투어별 품목·성불 정산·EN/한국어/日本語, 픽셀 글꼴과 즛토마요 문자) 추가`
