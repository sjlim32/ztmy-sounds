# 참전 기록 첫 방문 흐름·화면 나누기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 참전 기록 페이지를 첫 화면(숫자 요약 + 관리·보기 버튼) / 관리 / 보기 / ② 형식 선택(미리보기) / ③ 완성 화면으로 나누고, 처음 온 사람은 공연 고르기 → ② → ③으로 잇는다.

**Architecture:** 한 페이지(`/zutopia/attendance`) 안에서 화면 상태를 주소 해시로 관리한다. 해시 해석·정정은 순수 함수(`screen.ts`), 해시 구독·이동은 훅(`useAttendanceScreen`). 이미지 만들기는 지금 `ImageMaker`를 ② `ImageChooser`(축소 미리보기)와 ③ `ImageResultScreen`(PNG 생성·저장)으로 나눈다.

**Tech Stack:** Next.js 16 App Router(정적 export), React 19, TypeScript, html-to-image, vitest(node 환경).

**Spec:** `docs/superpowers/specs/2026-12-11-attendance-flow-redesign-design.md`

## Global Constraints

- 답·커밋 메시지는 한국어, 작업 단위마다 한 문장. 커밋 전에 사용자 확인. 푸시하지 않는다.
- README 로그(`### 26.12.11`)와 `docs/CONVENTIONS.md`(참전 기록 부분)를 기능 커밋에 함께.
- 브라우저로 확인하지 않는다. 검증은 vitest · `tsc --noEmit` · eslint · prettier · `pnpm build`.
- 글자 text-sm 이상, `rounded-card`·`rounded-control`, 알약·그라데이션 버튼·강조 막대 없음. 카드는 ②의 형식 카드 두 장만.
- 이미지 두 종류의 모양(`ShareImage`, `ReceiptImage`), 체크 저장 형식, 공유 코드 형식, 닉네임 저장은 바꾸지 않는다.
- 숫자 요약은 지금 그대로(참전 횟수·성불률 2개).

## Review Focus

1. 공유 링크 `#code=…`로 들어옴(기록이 있든 없든) — 관리 화면 + 받은 기록 확인이 보이고, 주소엔 `&code=`가 남다가 확인을 끝내면 `#manage` → Task 1 테스트 `parse-share-code`.
2. 체크 저장값을 읽기 전(`ready === false`) — 해시를 첫 화면으로 고쳐 쓰지 않는다(새로고침한 `#view`가 첫 화면으로 튕기지 않게) → Task 1 테스트 `resolve-waits-until-ready`.
3. 보기·② 화면에 있는 동안 기록이 0개가 됨(전부 해제, 빈 기록 불러오기) — 첫 화면으로 → Task 1 테스트 `resolve-no-records`.
4. 모르는 해시(`#foo`, 다른 페이지에서 쓰던 `#2023-04-21` 같은 값) — 첫 화면 → Task 1 테스트 `parse-unknown`.
5. ③에서 뒤로 가기 → ②, 다시 뒤로 → 앞 화면. 화면 이동은 `pushState`, 고쳐 쓰기(정정·코드 지우기)는 `replaceState` → Task 1 훅 구현 규칙, Task 3 검토 항목.

---

### Task 1: 화면 해시 해석과 화면 훅

**Files:**

- Create: `src/features/zutopia/attendance/screen.ts`
- Test: `src/features/zutopia/attendance/screen.test.ts`
- Create: `src/features/zutopia/attendance/useAttendanceScreen.ts`

**Interfaces:**

- Produces:

```ts
// screen.ts
export type Screen =
  "home" | "manage" | "view" | "make" | "make-square" | "make-receipt";
export function parseScreenHash(hash: string): {
  screen: Screen;
  code: string | null;
};
//   "#view" → view, "#manage&code=ZT1x" → manage + code, "#code=ZT1x" → manage + code, "" / "#foo" → home
//   코드 읽기는 share-code.ts extractCode를 쓴다.
export function screenHash(screen: Screen, code?: string | null): string;
//   home → "" , 그 밖 "#<screen>", code가 있으면 "#manage&code=<code>"(code는 manage에서만 붙인다)
export function resolveScreen(
  screen: Screen,
  state: { ready: boolean; attendedCount: number; heardCount: number },
): Screen;
//   ready false → 그대로. 기록 0개면 view·make·make-* → home. make-square인데 heardCount 0 → make.

// useAttendanceScreen.ts ("use client")
export function useAttendanceScreen(state: {
  ready: boolean;
  attendedCount: number;
  heardCount: number;
}): {
  screen: Screen; // resolveScreen 적용 결과
  code: string | null; // 주소의 공유 코드(있으면)
  go: (screen: Screen) => void; // pushState(screenHash(screen)) 후 상태 갱신
  replace: (screen: Screen, code?: string | null) => void; // replaceState
};
//   정적 HTML 단계(서버)에선 "home". 마운트 뒤 location.hash를 읽고 hashchange·popstate를 구독한다.
//   resolveScreen 결과가 읽은 화면과 다르면 replace로 주소를 맞춘다.
```

- [ ] **Step 1: 실패하는 테스트** — `screen.test.ts`:
  - `parse-screens`: `"#view"`→view, `"#manage"`→manage, `"#make"`, `"#make-square"`, `"#make-receipt"` 각각, code null.
  - `parse-share-code`: `"#code=ZT1abc"` → `{ screen: "manage", code: "ZT1abc" }`; `"#manage&code=ZT1abc"` → 같음.
  - `parse-unknown`: `""`, `"#"`, `"#foo"`, `"#2023-04-21"` → home, code null.
  - `screen-hash`: `screenHash("home")===""`, `screenHash("view")==="#view"`, `screenHash("manage","ZT1abc")==="#manage&code=ZT1abc"`, `screenHash("view","ZT1abc")==="#view"`.
  - `resolve-waits-until-ready`: `resolveScreen("view", { ready: false, attendedCount: 0, heardCount: 0 })==="view"`.
  - `resolve-no-records`: ready true, attendedCount 0 → view·make·make-square·make-receipt 모두 home; manage는 manage.
  - `resolve-square-needs-songs`: attendedCount 2, heardCount 0 → make-square는 make, make-receipt는 그대로.
- [ ] **Step 2: 실패 확인** — `pnpm vitest run src/features/zutopia/attendance/screen.test.ts` → 모듈 없음 FAIL
- [ ] **Step 3: `screen.ts` 구현** → Step 2 명령 PASS
- [ ] **Step 4: `useAttendanceScreen.ts` 구현** — `useState<{screen, code}>({screen:"home",code:null})` + 마운트 effect에서 `parseScreenHash(location.hash)` (react-hooks/set-state-in-effect 규칙: `useSyncExternalStore`로 hash를 구독하는 방식이면 effect 없이 된다 — `subscribe`는 hashchange·popstate, `getSnapshot`은 `location.hash`, 서버 스냅샷 `""`). 정정(`resolveScreen` 결과 ≠ 읽은 화면)은 effect에서 `history.replaceState` 후 `dispatchEvent(new HashChangeEvent("hashchange"))`처럼 구독자에게 알리는 방식. `go`/`replace`도 pushState/replaceState 뒤 같은 알림.
- [ ] **Step 5: 확인** — `pnpm exec tsc --noEmit`, eslint(`src/features/zutopia/attendance`) 오류 없음
- [ ] **Step 6: 커밋하지 않는다**(Task 3 커밋에 포함)

---

### Task 2: ② 형식 선택(미리보기)과 ③ 완성 화면

**Files:**

- Create: `src/features/zutopia/attendance/share/ImageChooser.tsx`
- Create: `src/features/zutopia/attendance/share/ImageResultScreen.tsx`
- Create: `src/features/zutopia/attendance/share/capture.ts`(만들기 로직 이동)
- Delete: `src/features/zutopia/attendance/share/ImageMaker.tsx`, `share/useImageFormat.ts`
- Modify: `src/features/zutopia/attendance/share/image-format.ts`(`IMAGE_FORMAT_KEY`·`parseImageFormat` 삭제), `image-format.test.ts`(해당 테스트 삭제)

**Interfaces:**

- Consumes: `canMakeImage`·`imageFileName`(image-format.ts), `buildReceipt`·`ReceiptLang`, `ReceiptImage`·`RECEIPT_WIDTH`, `ShareImage`·`pickShareLayout`·`SHARE_SIZE`·`SHARE_PIXEL_RATIO`, `buildFontEmbedCss`, `saveActions`, `useNickname`
- Produces:

```ts
// capture.ts — 지금 ImageMaker.make()의 본문(이미지 기다리기·글꼴 load·toBlob)
export async function captureImage(
  node: HTMLElement,
  format: ImageFormat,
): Promise<Blob>;
//   receipt: 글꼴 load(ReceiptPixel·ReceiptHangul) → width RECEIPT_WIDTH, height node.offsetHeight
//   square: width/height SHARE_SIZE. 둘 다 pixelRatio SHARE_PIXEL_RATIO, fontEmbedCSS.

// ImageChooser.tsx
export function ImageChooser(props: {
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
  /** 처음 흐름에서 왔을 때만 "홈페이지에서 보기" */
  showSiteOption: boolean;
  onChoose: (format: ImageFormat) => void;
  onViewSite: () => void;
}): JSX.Element;

// ImageResultScreen.tsx
export function ImageResultScreen(props: {
  format: ImageFormat;
  summary: AttendanceSummary;
  units: LiveUnit[];
  attended: ReadonlySet<string>;
  firstUnitIds: Readonly<Record<string, string>>;
  onBack: () => void; // "← 형식 고르기"
}): JSX.Element;
```

- [ ] **Step 1: 테스트 정리** — `image-format.test.ts`에서 `parseImageFormat` 테스트를 지우고 `pnpm vitest run src/features/zutopia/attendance/share` PASS 확인(남은 `imageFileName`·`canMakeImage` 테스트).
- [ ] **Step 2: `capture.ts`** — `ImageMaker.tsx`의 `waitForImages`와 만들기 본문을 옮긴다(동작 같게).
- [ ] **Step 3: `ImageChooser`** — 카드 두 장(태블릿 이상 2열, 모바일 세로). 각 카드: 미리보기 상자 + 이름("정사각형 카드" / "영수증") + `SOFT_PRIMARY_BUTTON_CLASS` "이미지 만들기"(`canMakeImage`가 false면 꺼지고 "세트리스트가 아직 없어 정사각형은 만들 수 없어요" text-sm). 미리보기는 상자 폭을 `ResizeObserver`로 재서 `scale = 상자 폭 / 원래 폭`(정사각형 1080, 영수증 `RECEIPT_WIDTH`)으로 `transform: scale()`, `transformOrigin: "top left"`, 상자 `overflow: hidden`. 정사각형 상자는 `aspect-square`, 영수증 상자도 같은 높이(위쪽만)이고 아래 64px를 종이색 → 투명 흐림 덧씌움. 영수증 미리보기는 `lang="en"`, 닉네임은 `useNickname` 값, `createdAt`은 마운트 때 `new Date()` 하나. 미리보기 안 요소는 `aria-hidden`, 카드 제목이 이름 역할. `showSiteOption`이면 카드 아래 "홈페이지에서 보기 →"(link 톤 버튼) → `onViewSite`.
- [ ] **Step 4: `ImageResultScreen`** — 위에 "← 형식 고르기"(`onBack`). 마운트하면 한 번 만든다(화면 밖 포털 → `captureImage`). 닉네임 입력(`useNickname`), 영수증이면 EN/한국어/日本語 토글(기본 en). 닉네임·언어가 마지막으로 만든 값과 다르면 "다시 만들기" 버튼이 켜진다. 만드는 동안 입력·토글·버튼 잠금. 결과는 지금 `ResultView` 그대로(파일 이름 `imageFileName(format)`, 영수증 미리보기는 `max-h-[60vh] overflow-y-auto`). 오류 문구는 지금 것.
- [ ] **Step 5: 옛 파일 삭제** — `ImageMaker.tsx`, `useImageFormat.ts` 삭제, `image-format.ts`에서 `IMAGE_FORMAT_KEY`·`parseImageFormat` 삭제. (AttendanceView의 참조는 Task 3에서 바꾸므로 이 단계 직후 tsc는 AttendanceView 한 곳만 실패해야 한다.)
- [ ] **Step 6: 확인** — `pnpm exec tsc --noEmit` → 오류가 `AttendanceView.tsx`의 ImageMaker 참조뿐인지 확인
- [ ] **Step 7: 커밋하지 않는다**(Task 3 커밋에 포함)

---

### Task 3: AttendanceView를 화면별로 나누고 문서 갱신

**Files:**

- Modify: `src/features/zutopia/attendance/components/AttendanceView.tsx`
- Create: `src/features/zutopia/attendance/components/ManageScreen.tsx`
- Modify: `src/features/zutopia/attendance/components/AttendPicker.tsx`(완료 버튼)
- Modify: `README.md`, `docs/CONVENTIONS.md`

**Interfaces:**

- Consumes: Task 1 `useAttendanceScreen`·`Screen`, Task 2 `ImageChooser`·`ImageResultScreen`(둘 다 `dynamic(..., { ssr: false })`로), 기존 `AttendanceResult`·`SharePanel`·`AttendPicker`·`SidePanel`
- Produces:
  - `AttendPicker`에 prop `onDone?: () => void` — 있으면 목록 아래(스크롤 끝이 아니라 창 아래에 붙은) `SOFT_PRIMARY_BUTTON_CLASS` 전체 폭 "완료" 버튼, 체크 0개면 꺼짐.
  - `ManageScreen` props: `{ units, attended, ready, onOpenPicker, onReplace, onImported, onPendingDone, pending: PendingImport | null, changed: boolean, onRemake: () => void }`

- [ ] **Step 1: 막대** — 지금 현황 막대에서 숫자(dl)는 그대로, 버튼 묶음을 `BarButton` 두 개 "참전 이력 관리"(`active = screen === "manage"`) / "참전 이력 보기"(`active = screen === "view"`)로 바꾼다(`chevron={false}`, tone plain). 다시 누르면 `go("home")`. 기록 0개면 숫자를 숨기고 보기 버튼은 disabled. 이미지·백업 `Popover` 두 개와 `Panel` 상태는 삭제.
- [ ] **Step 2: 화면 본문** — `screen`에 따라 막대 아래:
  - home: 알림 줄(지금 것 그대로; 백업 안내의 "백업" 버튼은 `go("manage")`). 기록 0개면 지금 `AttendanceResult`의 빈 상태 안내와 같은 문구 한 줄 + "공연 체크" 버튼.
  - manage: `ManageScreen` — "공연 체크" 버튼(체크 창 열기), `SharePanel`(창 밖에 그대로, `initialPending={pending}`, key를 pending으로 바꿔 새 코드가 오면 다시 그림), `changed`면 "이미지 다시 만들기 →"(`onRemake` → `go("make")`).
  - view: `SOFT_PRIMARY_BUTTON_CLASS` "이미지 만들기"(`go("make")`) + `AttendanceResult`.
  - make: `ImageChooser`(`showSiteOption = firstFlow`, `onChoose(f) → go(f === "square" ? "make-square" : "make-receipt")`, `onViewSite → go("view")`).
  - make-square / make-receipt: `ImageResultScreen`(`onBack → history.back()`).
- [ ] **Step 3: 처음 흐름** — `firstFlow` 상태(메모리): 체크 창이 자동으로 열린 경우(지금 `pickerChoice === null && attended.size === 0` 조건)에 연 창이면 true. 체크 창의 `onDone`: firstFlow면 창 닫고 `go("make")`, 아니면 창만 닫음. `ImageChooser`에 넘긴 뒤 다른 화면으로 가면 false로.
- [ ] **Step 4: 관리 화면 "바뀜"** — 관리 화면에 들어올 때 `attended`를 ref에 복사해 두고, 지금 `attended`와 집합이 다르면 `changed` true(체크·해제·불러오기·되돌리기 모두 같은 `attended`라 따로 셀 것 없음).
- [ ] **Step 5: 공유 링크** — 지금 code 읽기 effect를 `useAttendanceScreen`의 `code`로 바꾼다: 코드가 있으면 `decodeAttendance` → `pending` 설정, 체크 창 닫기, 화면은 이미 manage(해시 `#code=`·`#manage&code=` 모두 manage로 읽힘). `finishIncoming`은 `replace("manage")`(코드만 지움). 앱 안 브라우저 "다른 브라우저로 열기"는 `location.href`를 그대로 쓰므로 확인 전까지 코드가 남는다.
- [ ] **Step 6: 확인** — `pnpm vitest run` 전부 PASS, `pnpm exec tsc --noEmit` 오류 없음, `pnpm exec eslint src` 오류 없음
- [ ] **Step 7: 문서** — README `### 26.12.11`에 bullet: "참전 기록 페이지를 화면별로 나눔: 처음엔 공연 고르기 → 이미지 형식 고르기(정사각형·영수증 미리보기, 홈페이지에서 보기) → 완성 이미지, 기록이 있으면 숫자 요약과 "참전 이력 관리"(공연 체크·백업·불러오기)·"참전 이력 보기"(목록·이미지 만들기) 버튼만". `docs/CONVENTIONS.md` 참전 기록: 화면·해시 표(`screen.ts`), 공유 링크 `#manage&code=` 규칙, 형식 기억 키(`ztmy-sounds:attendance-image-format`) 삭제 반영, 영수증 섹션의 `ImageMaker` 언급을 `ImageResultScreen`·`capture.ts`로.
- [ ] **Step 8: 전체 확인** — prettier(바꾼 파일만), `pnpm vitest run`, `tsc`, eslint, `pnpm build` 성공
- [ ] **Step 9: 커밋(사용자 확인 후)** — `feat: 참전 기록을 첫 방문 흐름(공연 고르기 → 형식 미리보기 → 완성 이미지)과 관리·보기 화면으로 나눔`
