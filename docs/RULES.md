# 프로젝트 규칙

- **ずっと真夜中でいいのに。(ZUTOMAYO)** 전용 응원 가이드(CALL GUIDE) 사이트입니다. 사이트 안에서 이 기능은
  한국어 "응원 가이드", 영어 "CALL GUIDE"로만 부릅니다(콜 가이드·호응 가이드 등 쓰지 않음).

## 알려진 주의사항

- RSS(`/feed.xml`)의 곡 날짜와 사이트맵의 곡 페이지 lastmod는 빌드할 때 git 기록에서 읽습니다
  (`features/guide/lib/song-history-git.ts`). 얕은 클론(CI·Cloudflare Pages git 연동 등)에서 빌드하면
  모든 곡이 같은 날짜가 되니 전체 기록이 있는 저장소에서 `pnpm pages:deploy`로 배포하세요(빌드
  로그에 `[song-history]` 경고가 뜹니다).
- 이 저장소의 `supabase/migrations/`는 SQL Editor에서 손으로 적용합니다 — 원격 DB의 마이그레이션
  기록(`supabase_migrations.schema_migrations`)엔 다른 앱 기록만 있어 `supabase db push`를 쓰면
  안 됩니다. 파일은 다시 실행해도 안전하게(`create or replace`, `drop ... if exists`) 씁니다. 같은
  객체를 다시 정의하는 뒤 파일이 있으면 앞 파일만 다시 실행하지 말고 뒤 파일까지 순서대로 실행하세요.
- `@serwist/next`가 아니라 `@serwist/turbopack`을 씁니다. 이 프로젝트는 Turbopack으로
  빌드되는데, `@serwist/next`의 서비스워커 빌드는 webpack 전용이라 Turbopack에서는 아무
  경고 없이 서비스워커를 생성하지 못합니다.
- 서비스워커 미리 받기(precache) 목록은 `src/app/(pwa)/serwist/[path]/route.ts`의 `globPatterns`로
  정합니다. 기본값은 `public/` 전체라 첫 접속 직후 가이드·공연 이미지 약 7MB를 페이지와 같은 회선으로
  받아 모바일 첫 로딩을 느리게 했습니다. 빌드 결과물과 화면 틀(배경·커서·아이콘·로고)만 미리 받고,
  나머지 이미지는 처음 볼 때 `runtimeCaching`이 캐시합니다 — 큰 이미지를 `public/`에 새로 둘 때
  이 목록에 넣지 마세요(오프라인에선 한 번 본 이미지만 보입니다).
- `public/_headers`가 `/_next/static/*`(이름에 내용 해시가 붙은 JS·CSS·폰트)을 1년 `immutable`로
  캐시합니다. 해시가 없는 파일을 이 경로에 두지 마세요. `/serwist/sw.js`는 `no-cache` — 배포한 새
  서비스워커가 바로 닿게 합니다.
- `@next/mdx`는 App Router에서 `src/mdx-components.tsx`(`useMDXComponents` export)가
  없으면 동작하지 않습니다.
- 유튜브 플레이어는 `(pages)/guide/layout.tsx`에 한 번만 마운트됩니다. 곡 간 이동 시
  iframe이 재생성되지 않도록 하기 위함이니, 곡 상세 페이지 로직을 바꿀 때 이 구조를
  깨지 않도록 주의하세요.
- 모바일에서는 사이트 자체(문서/`body`)가 스크롤되지 않습니다. 루트 레이아웃의 `body`가
  `h-dvh overflow-hidden`으로 고정되어 있고, 중간 flex 컨테이너들이 `min-h-0`으로
  높이를 정확히 물려받아, 각 라우트의 내부 컨테이너(`/guide`의 곡 목록 `ul`, `/info`의
  `main` 등)가 자체 `overflow-y-auto`로 스크롤됩니다. 새 페이지/컴포넌트를 이 체인
  안에 추가할 때 중간에 `min-h-0`을 빠뜨리면 그 지점부터 내부 스크롤이 깨지고 다시
  `body`가 스크롤되기 시작하니 주의하세요.
- 개발 서버는 프로젝트당 하나만 뜹니다 (`.next/dev/lock`, Next 16.3+). 다른 포트로
  `next dev`를 또 실행해도 실제로 뜨지 않고 기존 서버의 PID/URL만 출력됩니다. 검증이
  필요하면 이미 떠 있는 서버(보통 `localhost:3000`)에 read-only로 접속해서 확인하세요.
- `package.json`엔 있는데 "Cannot find module"로 에러나면 `pnpm install`부터 실행해
  보세요 — `node_modules`가 `pnpm-lock.yaml`과 어긋나 있을 수 있습니다.
- 모바일 `body`는 `overflow: hidden`으로 절대 스크롤되면 안 되는데, WebKit은 visual
  viewport가 layout viewport보다 작아지면 `overflow: hidden`을 의도적으로 무시하고
  문서를 스크롤 가능하게 풀어줍니다 — 핀치 줌한 사용자가 화면 이동을 못 하게
  갇히는 걸 막기 위한 설계입니다(WebKit bug 240860 코멘트 참고). 탭을 오래
  비활성화했다가 돌아오면 브라우저 UI 상태가 바뀌며 같은 조건이 의도치 않게
  발생해, 문서가 헤더 높이만큼 스크롤된 채 복귀합니다 — 화면상 헤더가 사라지고
  레이아웃이 위로 붙어 보이는(새로고침하면 스크롤이 리셋되어 정상으로 돌아오는)
  원인입니다. `src/components/BodyScrollGuard.tsx`가 이를 교정하는데, 줌 중인
  사용자까지 원점으로 스냅시키면 접근성을 해치므로 `visualViewport.scale ≈ 1`일
  때만(즉 줌 안 됐을 때만) 스크롤을 (0, 0)으로 되돌립니다. "안 쓰이는 것 같다"고
  지우거나 무조건 리셋하게 단순화하지 마세요.
- iOS에서 하단 도구막대가 없는 환경(인앱 브라우저, 홈 화면 앱)은 화면 맨 아래에
  홈 표시줄이 겹칩니다. 화면 맨 아래에 붙는 버튼은 여백을 넉넉히 줘서 피합니다
  (예: `LyricsView`의 `mb-4`). `viewport-fit=cover` + `env(safe-area-inset-*)` 방식은
  한 번 넣었다가 뺐습니다 — 아래 상단 흐림의 원인으로 잘못 짚어 되돌린 것이라, 다시
  써도 그 문제와는 무관합니다.
- iOS 26 인앱 브라우저는 화면 위쪽 가장자리의 페이지 내용에 자체 흐림 효과를
  덧씌웁니다(`viewport-fit` 설정과 무관). 모바일 헤더가 일반 흐름에 있으면 글자가
  뿌옇게 가려져서, `MobileHeader`를 `fixed`로 두고 같은 높이의 빈 칸으로 자리를
  채웁니다.
- 홈 화면에 설치한 앱(PWA)은 Safari와 별도로 서비스워커 캐시를 갖고 있어서, 옛 캐시가
  남으면 브라우저에서는 멀쩡한 페이지가 설치된 앱에서만 열리지 않을 수 있습니다(실제로
  `/info`가 "This page couldn't load"로 죽었고, 앱을 지우고 다시 설치하니 해결됨 —
  어떤 캐시가 어긋났는지는 확인하지 못함). `src/app/global-error.tsx`가 오류 시
  서비스워커와 캐시를 지우고 한 번 다시 불러오므로, "설치된 앱에서만 안 된다"는 제보가
  오면 서버보다 이쪽을 먼저 의심하세요.
- MDX(`*.mdx`) 최상단 코드 블록은 `import`/`export`만 허용되고 순수 `const` 선언은
  안 됩니다 — 본문 JSX에서 쓸 값은 `export const`로 선언하세요.
- MDX에서 태그와 텍스트를 줄바꿈해서 쓰면 안쪽 텍스트가 별도 markdown 문단으로
  재파싱되어 `<p>` 안에 `<p>`가 중첩되는 잘못된 HTML이 되고, 적용한 className이
  조용히 사라집니다. 한 줄로 쓰거나 `mdx-components.tsx` 기본 스타일을 고치세요
  (Prettier가 저장 시 자동으로 여러 줄로 되돌릴 수 있으니 주의).
- `src/mdx-components.tsx`의 커스텀 컴포넌트(h2/p/ul/li 등)는 `...props`를 펼치고
  `className`을 `cn()`으로 병합해야 합니다 — 안 그러면 `.mdx` 파일 안에서 태그에 준
  className이 무시됩니다.
- Tailwind Preflight가 `img { height: auto }`를 깔아둬서 `next/image`의 `height`
  prop을 덮어씁니다 — 크기 고정/크롭(`object-cover`)이 필요한 썸네일은 인라인
  `style={{ width, height }}`도 함께 지정하세요.
- `createBuildTimeSupabaseClient()`(`src/lib/supabase/build-time-client.ts`)는
  이름 그대로 빌드 타임 전용입니다. `next.config`가 `output: "export"`라 런타임
  서버가 없으므로, 이 함수는 서버 컴포넌트 최상위(`page.tsx`)에서만 호출하고
  클라이언트 컴포넌트로 전달하면 안 됩니다. `NEXT_PUBLIC_SUPABASE_URL` /
  `NEXT_PUBLIC_SUPABASE_PUB_KEY` 환경변수(`.env.local`)가 없으면 빌드가
  즉시 에러를 던집니다.
- Supabase `lives.live_date`는 `timestamptz`라 `"2026-09-06T00:00:00+00:00"`처럼
  전체 타임스탬프 문자열로 내려옵니다. 날짜 부분만 쓰려면(`lives/data.ts`의
  `formatLiveDate`) `"T"` 앞부분만 잘라 파싱해야 합니다 — 그냥 `split("-")`하면
  시간대 오프셋이 day 자리에 섞여 `NaN`이 됩니다(실제로 한 번 발생한 버그).
- Tailwind는 등록 안 된 variant/값(`table:gap-2`처럼 `tablet:` 오타, `w-824`처럼
  스케일에 없는 임의 숫자)을 빌드 에러 없이 조용히 무시합니다 — 클래스가
  그냥 아무 효과 없이 사라질 뿐이라 눈으로 봐도 잘 안 티가 납니다(둘 다 실제
  발생한 버그). 의심되면 빌드 결과 HTML에서 그 클래스 문자열을 grep해보세요.
- 로컬 폰트(851MkPOP, LINE Seed KR)는 원본이 아니라 `scripts/subset-fonts.mjs`가
  만든 서브셋(`src/fonts/subset/`, git 미포함)을 로드합니다 — 원본을 그대로
  preload했을 때 첫 로딩 5.6MB 중 4.3MB가 이 폰트들이었습니다. `layout.tsx`의
  경로를 원본으로 되돌리지 마세요.
  - 서브셋은 `next.config.ts`가 dev·build 시작 때 만듭니다(입력이 같으면
    건너뜀). 개발 서버가 떠 있는 동안 바뀐 글자는 `pnpm fonts:subset`을 실행하면
    재시작 없이 반영됩니다.
  - 851MkPOP에는 가나·ASCII와 소스의 `jp: "…"` 글자만, LINE Seed KR에는 KS X
    1001 한글과 `src/`에 등장하는 한글만 들어 있습니다(한글 외 글리프는 전부
    유지). 그 밖의 글자는 시스템 폰트로 보입니다.
  - LINE Seed KR은 굵기마다 두 조각입니다. 기본 조각(`-core`, 약 90KB)은 라틴·문장 부호·
    CJK 기호·가나와 `src/`·`EXTRA_CORE`의 글자만 담아 미리 받고, 나머지 조각(`-rest`)은
    남은 KS X 1001 음절·기호를 담아 그 글자가 화면에 나올 때만 받습니다. 나머지 조각의
    @font-face는 스크립트가 `src/fonts/subset/line-seed-kr-rest.css`로 만들고(정확한
    `unicode-range` = 후보 블록 − 기본 조각 글자, 한자 U+3400–9FFF 제외), `DeferredFonts`가
    첫 화면 뒤에 불러옵니다. 범위에 기본 조각 글자가 걸리면 기본 조각을 받는 동안 브라우저가
    나머지 조각까지 받기 시작하고, 한자가 걸리면 일본어 제목 때문에 받게 되니 손으로
    넓히지 마세요. 빌드 결과에 나머지 조각 범위의 글자(한글·기호, 예: ♡ （ ）)가 있으면 `postbuild`가
    경고로 알려 주니 `EXTRA_CORE`에 추가하세요.
  - 글꼴 목록 순서는 기본 조각 → `"LINE Seed KR Rest"` → 기본 조각의 대체 글꼴(next/font가
    만드는 `local(Arial)`)입니다(`layout.tsx`의 `--font-line-seed-kr-stack`). 대체 글꼴이
    나머지 조각보다 앞이면 나머지 조각의 그리스·키릴 문자·기호(™ ↑ ≤ 등)를 Arial이
    가로챕니다.
  - 그래서 `pnpm build`가 끝에 `out/`을 검사해(`postbuild`), `font-mkpop` 클래스
    요소의 글자나 한글 중 서브셋에 없는 것이 있으면 빌드를 실패시키고 고칠 곳을
    알려 줍니다 — 다른 형태로 선언한 제목, 제목이 아닌 텍스트에 쓴 `font-mkpop`,
    Supabase에서 온 드문 음절(→ 스크립트의 `EXTRA_CORE`)이 여기서 걸립니다.
    `next build`를 직접 실행하면 이 검사를 건너뛰니 배포는 `pnpm pages:deploy`로
    하세요.
  - Thin(100) 굵기는 로드하지 않습니다 — `font-thin`은 Regular로 보입니다.
- LINE Seed KR은 세로 높이 값이 폰트 안의 표마다 달라서(hhea 1050/274 vs typo 750/250 +
  줄 간격 324, typo 우선 표시 켜짐) Mac은 hhea를, Windows는 typo를 씁니다 — 그대로 두면
  Windows에서만 한글이 줄 안에서 약 0.14em 위로 떠서 배지·버튼 글자가 위로 치우칩니다.
  `layout.tsx`의 `localFont` `declarations`(기본 조각)와 `subset-fonts.mjs`가 만드는 나머지
  조각 CSS 양쪽에 Mac 값(ascent 105% / descent 27.4% / gap 0%)으로 고정해 두었으니 지우지
  마세요(한쪽만 바꾸면 같은 줄에서 두 조각 글자 높이가 어긋남). 폰트 파일을 바꾸면 이 값도 새 파일의 hhea로
  다시 맞춥니다. (LINE Seed JP·IBM Plex Mono·851MkPOP은 두 OS가 같은 값을
  써서 해당 없음.)
- LINE Seed JP(fontsource, 일본어 한자용)는 루트 레이아웃에서 import하지 않고
  `DeferredFonts`가 첫 화면 뒤에 동적 import합니다 — @font-face 248개(압축 약 70KB)가
  모든 페이지의 화면 그리기를 막았기 때문입니다. Quattrocento도 쓰는 곳
  (`features/zutopia/lives/title-font.ts`)에서만 불러옵니다. 한글·일본어가 없는 글꼴이라
  `className` 대신 `variable` + 사이트 기본 글꼴(`--font-sans`)을 이어 붙여 씁니다. 전역 폰트를 새로 넣을 땐
  그 CSS가 모든 페이지의 첫 CSS에 실린다는 점을 생각하세요.
- R2 이미지(`assets.ztmy-sounds.fans`)는 Supabase에 든 주소 그대로 씁니다. 참전 기록 이미지
  만들기(html-to-image → canvas)는 다른 출처 이미지를 fetch로 읽으므로, **R2 버킷의 CORS
  규칙**(GET/HEAD, 사이트 주소·`http://localhost:3000` 허용)이 있어야 합니다. 규칙이 빠지면
  커버가 빈칸이거나 이미지 만들기가 실패합니다.
  - 이미지 안 커버 주소에는 `?share=1`을 붙입니다(`ShareImage`의 `shareImageSrc`) — 페이지의
    `<img>`가 CORS 헤더 없이 받아 둔 캐시를 fetch가 다시 쓰면 CORS에 막히기 때문입니다.
    전역 `cacheBust`는 글꼴 주소까지 바꿔 캐시를 못 쓰게 하니 쓰지 않습니다.
  - 글꼴은 `buildFontEmbedCss`로 이미지 글자에 필요한 서브셋 woff2만 넘깁니다(안 넘기면
    LINE Seed JP 서브셋 전부, 약 10MB).
  - WebKit(아이폰의 모든 브라우저·맥 Safari)은 SVG 안 그림을 디코딩하기 전에 canvas에 그리면 그 그림(로고·커버)을
    빠뜨리거나 통째로 빈 canvas를 내고, 오류 없이 그대로 PNG가 됩니다(그림 빠진 이미지, 투명해서 까맣게 보이는 영수증).
    그래서 `capture.ts`는 WebKit에서 한 번 미리 그려 버리고, 만든 PNG를 표본 픽셀로 검사해(`capture-check.ts` — 전부
    투명이면 빈 그림, 받아진 `<img>` 자리가 한 색이면 빠진 그림) 최대 3번 다시 그린 뒤에도 그러면 실패로 던집니다
    (화면은 "만들지 못했어요" + 다시 만들기). 배율은 기본 2배, iOS canvas 넓이 한도(4096²)를 넘는 긴 영수증은 낮춥니다.
  - canvas 읽기를 막는 브라우저(Firefox 핑거프린팅 저항 `privacy.resistFingerprinting`·Tor·LibreWolf 등)는
    읽은 값이 무작위라 PNG가 가짜 줄무늬가 되고 위 검사도 우연히 통과/실패합니다. 그래서 그리기 전에 16px canvas에
    확인 색을 칠해 다시 읽어 보고(`readbackBlocked`), 절반 넘게 다르면 `CanvasBlockedError` → 설정 안내 문구
    (`failedBlocked`). Firefox 기본 핑거프린팅 보호(엄격 모드·사생활 보호 창)는 통과합니다.
  - 로컬에서 Firefox·Chromium으로 확인할 때는 `localhost`가 커버 서버 CORS 허용 목록에 없어 커버가 안 받아집니다 —
    Playwright `page.route`로 `https://ztmy-sounds.fans/**`를 로컬 `out/`에 이어 실제 도메인으로 띄웁니다.
  - 작은 자리(목록 커버·연혁 카드·공연 체크 목록·`ZoomableImageGroup` 썸네일 줄과 확대 보기 미리보기 등)는 `ThumbImage`(`src/components/ThumbImage.tsx`)로
    Cloudflare 이미지 변환 주소(`/cdn-cgi/image/width=…,quality=90,format=auto/…`, `src/lib/thumb.ts`)를 씁니다.
    ztmy-sounds.fans 존의 Images → Transformations가 켜져 있어야 하고(무료 한 달 서로 다른 변환
    5,000개), 실패하면 원본 주소로 돌아갑니다(React가 붙기 전에 실패한 것도 붙는 순간 확인).
    곡·앨범 상세 커버(보이는 폭 400의 2배)와 공연·투어·일정 포스터(화면 폭별 srcset, `sizes`
    `(max-width: 49.99rem) 100vw, 800px`)도 줄인 주소를 씁니다 — q90에서 커버 표본 합계 약 12%, 포스터 표본
    합계 8~29% 작음(원본보다 큰 후보는 Cloudflare가 원본 크기로 줌). 확대 창·이미지 만들기 커버는 원본.
  - 사이트 안 `public/assets/` 이미지(`/assets/…`)도 같은 존이라 `thumbSrc`가 `/cdn-cgi/image/…/assets/…`로
    바꿉니다(예: 홈 공연 포스터 575KB → 약 38KB). 개발 서버엔 `/cdn-cgi/`가 없어 한 번 실패한 뒤 원본으로 보입니다.
  - 변환은 `quality=90`입니다. 95는 눈에 띄는 화질 차이 없이 avif가 90보다 1.5~1.8배 커서(후지록 포스터
    800px 66KB → 115KB, 원본 117KB와 거의 같음) 90으로 낮췄습니다. 그래도 **원본과 비슷한 크기로 요청하면
    원본보다 커집니다**(페스티벌 공지 94KB → 800px 136KB). 그래서 변환은
    원본이 보이는 크기보다 훨씬 클 때만 씁니다 — 목록 썸네일, 그리고 `ZoomableImage`의 `resized`를
    켠 이미지(`/info`의 키비주얼(맨 위·프롤로그)·지도·공식 일정표: 화면 폭별 srcset, 확대 창은
    원본, 폭을 지정한 썸네일만 — 높이만 주면 srcset 없이 한 장). 원본이 작은
    이미지(공지 그림, 일정 번역본)는 원본 그대로 둡니다.
  - 움직이는 webp(응원 가이드 동작 그림)는 Cloudflare가 변환하지 않고 원본을 그대로 줍니다. 이미
    손실 압축된 파일이라 다시 인코딩해도 커지기만 해서(haze 803KB → 939KB 이상) 손대지 않았습니다.
  - 예전엔 Pages Function 프록시(`/r2/*`)로 같은 출처를 만들었지만, 이미지 요청마다 Function이
    실행되어 무료 한도(하루 10만 요청)를 넘으면 사이트 전체 이미지가 깨질 수 있어 없앴습니다.
