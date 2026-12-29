# 컨벤션

## 프로젝트 구조

기능(feature) 단위로 나뉘어 있습니다 — 페이지·컴포넌트·데이터·도메인 로직을
전부 `src/features/<기능>/` 아래에 모으고, `src/app/`은 라우팅(페이지 조립)만
담당합니다. 여러 기능에서 공유하는 것만 `src/components/`, `src/lib/`에 둡니다.

```text
src/
  app/
    (pages)/               # 실제 페이지 라우트 그룹 (레이아웃에 헤더/푸터 포함)
      guide/                # /guide, /guide/[songId]
      slam/                 # /slam, /slam/[songId]
      info/                 # /info
      zutopia/              # /zutopia, /zutopia/[category], /zutopia/[category]/[slug],
                             # /zutopia/albums, /zutopia/songs
      credits/              # /credits
    [lang]/                 # 일본어·영어(/ja·/en) 루트 레이아웃 — 번역된 페이지만
                             # (지금은 zutopia/attendance). 셸은 site-shell.tsx를
                             # (pages)/layout.tsx와 같이 씀(아래 "다국어")
    site-shell.tsx          # html·body·글꼴·머리·바닥글 공통 셸(언어만 받음)
    (pwa)/                  # 서비스워커 전용 라우트 그룹 (레이아웃 없음)
      serwist/              # 서비스워커를 서빙하는 라우트 핸들러
      sw.ts                 # 서비스워커 엔트리
    feed.xml/route.ts       # /feed.xml 응원 가이드 RSS (빌드 때 out/feed.xml로 생성).
                             # 내용은 features/guide/lib/feed.ts, 곡 날짜는
                             # features/guide/lib/song-history-git.ts(아래 guide/ 참고).
                             # 커밋 전 새 곡은 빌드 시각. 모든 페이지 <head>에
                             # alternates.types로 피드 링크(루트 layout)
  features/                 # 기능 단위 모듈. 각 폴더는 보통 components/lib(/data) 구성
    guide/                  # 곡 가이드(영상+가사+응원법). *-context.tsx로 플레이어/모드 상태 보유
                             # 상세 화면 tablet 이상: 영상 위 GuideDetailToolbar
                             # (면·테두리 없는 GHOST_BUTTON_CLASS — 곡 목록 드로어
                             # SongListDrawer / 공유 / 이전 곡 │ 다음 <곡 제목>.
                             # 목록으로 돌아가기는 헤더 ‹), 영상 아래 CallLegend
                             # (응원 표시 안내 — 누르는 기능이 없어 아이콘+이름만,
                             # 박스 없음), 그 아래 SongDescriptionPanel
                             # (Song.description, 없거나 비면 칸을 숨김 — 모바일은
                             # 가사 목록 맨 위 카드로 보여 주고, 재생 중인 줄
                             # 순번은 그 카드만큼 보정한다(LyricsView)), 둘의
                             # 오른쪽에 동작 예시 GIF 칸(SwingGuideGifSlot).
                             # 곡 상세에선 영상 영역이 위쪽 정렬(목록 화면의
                             # 공지는 가운데 정렬 그대로 — GuideMainScrollArea).
                             # 자동 스크롤 토글은 가사 영역 오른쪽 아래. 곡별
                             # 싱크·가사 오류 제보(SongReportLink)는 PC는 가사
                             # 영역 왼쪽 아래 어두운 면 버튼(floating), 모바일은
                             # 영상 아래 줄 오른쪽 사이렌 아이콘 버튼(inline,
                             # SirenIcon — "문제 알리기"). 음원/라이브 전환
                             # (SongVersionToggle — `음원 (●━━) 라이브` 스위치,
                             # 고른 쪽 글자 분홍)은 영상을 바꾸는 기능이라 영상
                             # 쪽에 둔다 — PC는 영상 위 버튼 줄 곡 목록 옆, 모바일은
                             # 영상 아래 줄 오른쪽(오류 제보 앞). 음원 버전(origin)
                             # 데이터가 있는 곡만 보인다.
                             # 모바일 곡 상세: 상단 바 가운데에 곡 제목
                             # (MobileSongTitle — 전역 MobileHeader가 곡 데이터를
                             # 안 불러오도록 가이드 layout이 겹쳐 그리고, 헤더는
                             # 로고를 비움), 본문의 선택된 곡 줄은 숨김. 영상
                             # 아래 한 줄에 작은 응원 표시 안내(CallLegend
                             # compact) + 오류 제보. 모바일은 목록 ↔ 곡 상세 전환
                             # 애니메이션(곡 줄 접힘·영상 펼침)이 없고 가사
                             # fade만 남긴다. 목록으로 돌아오면 보던 스크롤 위치로
                             # 복원(GuideListScroll).
                             # 곡 목록 필터(SongFilterBar)는 필터 칩 전용 스타일,
                             # 모바일은 줄마다 한 줄 가로 스크롤. 이 세로 열의
                             # 폭은 lib/player-layout.ts 한 곳에서 정한다.
                             # 곡 페이지 제목·설명은 lib/song-meta.ts(응원·슬램 곡
                             # 페이지 메타데이터와 RSS가 같이 씀). 곡 파일의 git
                             # 날짜(RSS 추가일·사이트맵 lastmod)는 lib/song-history-git.ts
                             # (빌드 전용, server-only) — 기록 해석은 lib/song-history.ts
                             # (순수·테스트): 이름 변경만 따라가고 복사는 안 따라감,
                             # not-yet/에서 옮긴 날 = 추가된 날, 이름만 바꾼 커밋
                             # (R100, 번호 재정렬)은 수정일로 치지 않음.
                             # 응원 색·이름·설명은 lib/call-tag-style.ts.
                             # 응원 아이콘은 public/assets/guide/shamoji/의 샤모지
                             # 세트(그림만 256px `<이름>.webp`, 한자·영문 포함
                             # 512px `<이름>-label.webp`) — 스윙=swing, 클랩=clap,
                             # 떼창=sing, 댄스=dance. 응원 색은 이 아이콘 색에서 뽑았으므로
                             # 아이콘을 바꾸면 색도 함께 바꾼다. 슬램은
                             # public/assets/guide/slam.svg(노랑). 예전 응원
                             # 아이콘(옛 public/assets/song/)은 쓰지 않고
                             # shamoji/legacy/default/에 보관만 한다. 공지
                             # "응원법 구분 방법"도 샤모지 라벨 버전을 쓴다.
                             # 가사 아이콘은 모바일 22px /
                             # 태블릿 이상 28px(칸은 36px로 둘레 여백), 응원 표시
                             # 안내는 라벨 포함 버전 48px(CallIcon withLabel).
                             # 곡 목록(/guide) 필터: SongFilterBar(중요도 /
                             # 응원법 두 줄, AND) + lib/song-filter.ts. 중요도는
                             # Song.importance("essential" 필수 숙지 /
                             # "recommended" 예습 중요)를 곡 파일에 직접 적는다.
                             # 필터 상태는 레이아웃이 유지하는 동안 남고, 곡이
                             # 선택된 동안엔 적용하지 않는다(접힘 애니메이션용).
                             # 응원 단어(**…**/^…^)는 발음 줄에서만 응원 색
                             # 형광펜, 원문·번역·응원 설명은 배경·테두리 없이
                             # 응원 색 굵은 글자로만 표시한다. 응원 태그가
                             # 있는데 발음 줄에 그 모드의 강조 표시가 없으면
                             # 발음 줄 전체에 형광펜을 칠한다.
                             # 응원 설명 앞엔 응원 종류 이름("흔들기" 등)을 붙이지
                             # 않는다(왼쪽 아이콘·글자 색이 이미 알려줌).
                             # 가사 줄은 [아이콘 칸 | 본문] 두 칸 그리드라 아이콘이
                             # 본문 첫 줄(응원 설명/원문) 세로 가운데에 맞고, 응원
                             # 태그가 이어지는 구간은 첫 줄에 아이콘 + 아래로
                             # 응원 색 세로선(lib/line-tag.ts getTagRunPositions,
                             # LyricLine RunLine/GutterMarker). ♫만 있는 간주 줄은
                             # 구분선 ── ♫ ── (MusicBreak, 응원 아이콘은 음표
                             # 옆), 재생 중엔 ♪♫♪가 박자 타듯 들썩이고 구분선이
                             # 분홍빛으로 밝아지며, 응원 아이콘도 줄 왼쪽 아이콘과
                             # 같은 응원별 애니메이션을 한다(MusicBreakIcon). 글자가 있는 간주(밴드 소개
                             # 등)는 기존 가운데 정렬 그대로.
                             # 재생 중인 줄은 테두리·둥근 모서리 없이 옅은 배경
                             # — 응원 줄은 그 응원 색, 아니면 보라(나머지 줄
                             # 글자는 흐리게, LyricsView의 :has 선택자)으로
                             # 표시하고, 가사 영역(LyricsView)은 배경 흐림 +
                             # 살짝 어둡게 해서 그 색이 사이트 배경과 섞이지
                             # 않게 한다. 가사 글자 크기는 발음 > 원문 > 번역.
                             # 재생 중인 응원 줄은 아이콘 칸도 강조 — 아이콘은
                             # 배경 없이 퍼지는 고리(PingRing) + 응원 색 빛, 구간
                             # 안 줄은 세로선 위 재생 점 + 후광·고리(ActiveHalo).
                             # 재생 중이 되어도 크기가 바뀌는 스타일(글자 굵기,
                             # 요소 개수 등)은 쓰지 않는다 — 줄이 바뀔 때마다
                             # 가사가 흔들려 보인다.
      data/
        songs/              # 정식 공개곡 — 곡 하나당 파일 하나, index.ts가 취합
        not-yet/            # 아직 가이드 미공개곡 데이터
        origin/             # 원본(수정 전) 가사/정보 백업
    home/                   # 홈 화면. 라우트(app/(pages)/page.tsx)는 서버
                             # 컴포넌트로 곡 제목만 뽑아 HomeScreen(클라이언트)에
                             # 넘긴다 — 곡 데이터를 홈에서 직접 import하면 가사
                             # 전체가 홈 번들에 실린다.
                             # PC: 왼쪽 위 로고(h1)+소개 문구(Header), 왼쪽 공연 카드
                             # (NextEventCard) + 원정 카드 아래 공연 안내 버튼
                             # 카운트다운은 1초 타이머 하나(useNowEverySecond)로
                             # 내한·원정을 같이 계산(getEventCountdown — 투어·다일
                             # 공연 모두 공연마다 시작 3시간 뒤 다음 공연으로).
                             # 남은 시간은 "44일 03:12:30"(날을 시간으로 바꾸지
                             # 않음, 아래에 작게 총 시:분:초 1059:12:30 — 하루 미만이면 뺌), 모두 끝나면 라벨은 doneLabel(LAST VISIT)로,
                             # 마지막 공연일로부터 지난 시간을 센다.
                             # 티켓(BoardingTicket)과 카운트다운은 카드 한 장 —
                             # 사이는 점선 절취선, 면·테두리는 NextEventCard가
                             # 카운트다운을 감싸 맡는다(Countdown엔 면 없음).
                             # 모바일은 토글 띠·티켓·카운트다운이 간격 없이 한 면.
                             # (ConcertQuickPanel, 패널은 오른쪽으로 열림 — 내한
                             # 카드를 펼쳐도 숨기지 않음). 버튼 두 줄 문구는
                             # lib/quick-panel-summary.ts가 고른다: 당일 일정 >
                             # 접수·입금·굿즈 주문 마감 > 3일 이내 공연 > 접수
                             # 시작·당락 발표·굿즈 판매 시작 > 다음 공연(투어
                             # 이름은 위 카드와 겹쳐 안 씀). 굿즈는 주문 링크가
                             # 있는 회차(온라인 주문)만 잡고, 둘째 줄은 shortName.
                             # 버튼 높이는 빈 자리와 같은 48px(TRIGGER_HEIGHT).
                             # 태블릿 이상 패널은 버튼 아래끝~화면 위 16px까지로
                             # 높이를 막아 화면 위로 넘치지 않는다. 열면 닫기
                             # 버튼으로 포커스, 바깥을 누르면 닫힘. 패널 안
                             # 스크롤은 scrollIntoView 대신 스크롤 영역
                             # ([data-panel-scroll])만 움직인다(body 스크롤 금지), 오른쪽
                             # 메뉴(MainNavLink) + 곡
                             # 바로가기(PracticeShortcuts: 이어서 연습 = guide/
                             # lib/last-song.ts + 필수 숙지 곡).
                             # 이어서 연습하기 칸은 브라우저 저장값이라 늘 같은
                             # 높이로 자리를 잡고(하이드레이션 전 invisible —
                             # lib/use-mounted.ts, 연 곡이 없으면 안내 문구),
                             # 뒤늦게 끼어들어 오른쪽 열이 밀리지 않게 한다.
                             # 모바일 곡 칩 줄은 스크롤바 대신 오른쪽 끝 2rem
                             # 흐림(mask) + 같은 폭 끝 여백(pr-8)으로 더 있음을 알린다.
                             # 메뉴와 곡 카드는 화면 높이와 상관없이 세로 1열,
                             # 높이가 모자라면 카드 안 전체가 스크롤.
                             # 화면 높이 700px 이하(xlow)는 푸터를 숨기고 왼쪽
                             # 열의 로고·포스터·카운트다운을 줄인다(왼쪽 열은
                             # 공연 안내 패널이 오른쪽으로 열려 스크롤 박스로
                             # 못 만든다 — 세로로 뭔가 더하면 1440×650에서 확인).
                             # PC 화면 가장자리 여백은 네 귀퉁이·푸터 모두 40px로
                             # 맞춘다(메뉴는 버튼 안쪽 여백 때문에 right-6).
                             # 모바일: 상단 바 [로고 | 메뉴] →
                             # 소개 문구 → 메뉴 → 곡 바로가기 → 공연 카드 →
                             # 공연 안내 → 푸터. 360×640에서도
                             # 넘치지 않게 맞춰 두었으니 세로로 뭔가 더하면
                             # 그 크기에서 확인한다.
    info/                   # /info 페이지 콘텐츠 (info.mdx + 렌더 컴포넌트).
                             # 탭(공연/축제/콜라보/팝업) 소속은 info.tsx의
                             # INFO_TABS/INFO_TAB_SECTIONS 하나로만 관리하고
                             # (섹션 쪽엔 안 붙임 — 섹션 하나가 여러 탭에
                             # 동시에 속할 수 있어서), InfoTabs/TabSection/
                             # lib/use-info-tab.ts가 이를 읽어 렌더링한다.
                             # 탭 바(InfoTabs)는 본문이 아니라 헤더(SiteHeader)에
                             # 있다 — 탭을 바꾸면 본문의 탭 내용 시작점
                             # (INFO_TAB_ANCHOR_ID)으로 스크롤한다.
                             # 열린 탭은 주소 해시(/info#popup)에 두어 새로고침·
                             # 링크 공유에도 유지된다(탭 id = 해시).
                             # 공연 목록(SCHEDULE_SHOWS)과 공연별 당일 시간표
                             # (getShowSchedule — 개장 = 개연 1시간 전)는
                             # schedule.ts 한 곳에 둔다. lib/schedule-status.ts가
                             # 다음(또는 오늘) 공연과 당일 진행 상태를 현지 일본
                             # 시각으로 계산한다. 공연 관련 링크 모음은 links.ts.
                             # 투어 전체 일정(data/tour-schedule.ts)은
                             # TourScheduleTable 표(날짜 / 도시 / 장소 / 인원수,
                             # 월 구분 줄) 하나로 /info 일정 탭과 홈 공연 안내
                             # 패널이 같이 쓴다. 홈 패널은 시기별로 바뀐다:
                             # 다음 공연 3일 이내(당일 포함)면 그 공연 시간표
                             # (ScheduleTimeline, 당일엔 지금 일정 강조), 티켓
                             # 접수가 아직 진행 중이면(입금 기간까지) 접수 일정
                             # (TicketRoundList — 회차마다 카드 대신 구분선 줄,
                             # 끝난 회차는 숨기고 "마감된 회차 N건"으로 /info#ticket,
                             # 접수 중·입금 중 회차 강조,
                             # 끝나지 않은 회차는 당락·입금 기간도 표시, 접수·
                             # 입금 중 회차는 신청/당락 확인·지불 링크) +
                             # 접힌 투어 일정표, 접수가 끝나면 투어 일정표를
                             # 항상 펼치고 다음 공연 줄 강조·지난 공연은 접음.
                             # 굿즈 판매가 안 끝났으면 투어 일정표 앞에 굿즈
                             # 판매 일정(GoodsRoundList — 같은 구분선 줄, 끝난
                             # 회차는 숨기고 /info#goods 링크, 판매 중 회차는
                             # 마감 D-day·주문 링크).
                             # 투어 일정 탭은 구역마다 카드 밖 제목 줄(SectionHeader) + 카드 하나:
                             # "투어 규모"(큰 숫자 셋 + 구분선 목록 한 장 — TourSchedule), "전체 일정"
                             # (표 한 장, 제목 줄 오른쪽에 전체 지도 이동·구글 지도 버튼, 각주는 면 없이),
                             # "지도 및 포스터"(액자 없이 그림 + 아래 캡션 — CaptionedFigure).
                             # 맨 위 포스터 아래 공연 정보(EventDetails)는 카드 하나: 위 보딩 티켓 띠
                             # (components/TicketStrip — 일시 · 장소(지도 링크, 괄호 안은 아래 줄)) + 아래
                             # 줄마다 라벨 + 링크(구분선, 접수 전 링크는 흐리게) — 지금 눌러야 하는 티켓 신청·이동 방법은 버튼,
                             # 참고용인 당락 확인(끝난 선행, url.result)·공식 링크는 밑줄 글자 링크(글자 + ↗, 앞 아이콘 없음). "1차 선행 (국내)"
                             # 처럼 이름 끝 괄호 앞이 같은 연달은 링크는 묶음 이름 한 번 + 괄호 안 글자 링크로(lib/group-links.ts).
                             # 티켓 탭 접수 일정(TicketSchedule)은 끝난 회차를 흐리게 하되 당락 확인 버튼(round.resultLinks)은 또렷하게 남긴다.
                             # 일반 발매(선착순·매진)는 추첨 회차와 모양이 달라 TICKET_GENERAL_SALE로 따로 두고 목록 맨 아래에. 신청할
                             # 티켓이 없으면 url.ticket 대신 url.ticketStatus("전 36공연 매진" + 리세일 FAQ 링크)로 "티켓" 줄을 보여준다.
                             # 굿즈 탭 데이터(판매 일정·라인업·유의사항·룩북)는
                             # data/goods.ts 한 곳(출처: 공식 공지 news/669). 판매
                             # 일정(GoodsSchedule)은 회차마다 구분선 줄 — 시각으로
                             # 예정/판매 중(D-Day·주문 버튼)/종료, 시작이 정해지지
                             # 않은 회차(넷오더)는 "순차 공지". 라인업(GoodsLineup)은
                             # 카드 한 장 안에서 분류별 작은 제목 + 상품마다 이름 ·
                             # 한정 표시(오른쪽 가격) 줄과 그 아래 색상 줄(태블릿
                             # 두 단). MART 전용 한정 색은 분홍 글자.
                             # 공연 정보 카드의 "굿즈 구매" 줄은 InfoEvent.url.goods.
                             # DetailField/DetailList(라벨: 값 카드)는
                             # 티켓/굿즈 안내처럼 반복되는 목록에 재사용한다.
                             # ImageGallery는 이미지 묶음을 태블릿 이상에선
                             # 그리드로, 모바일에선 세로(stack) 또는 가로 넘김
                             # (swipe, 장수가 많을 때)으로 보여주고 어느 걸 눌러도
                             # 같은 확대 뷰에서 묶음 전체를 넘겨 본다.
    notice/                 # 공지사항 (MDX 콘텐츠 + 데이터 + 노출/해제 로직)
                             # 화면별 목록은 data/index.ts의 getNoticesForMode
                             # (슬램 가이드 = isSlamVisible, 응원 가이드 = 그 외).
                             # isAlwaysOpen(처음에 펼쳐 둘 공지)은 화면마다
                             # 하나씩 — 같은 화면에 둘 이상이면 개발 중 경고.
      content/              # 공지 MDX 프로즈
    zutopia/                 # 즛토피아 허브: 카테고리→항목 2단 구조(registry.ts) +
                             # 곡/앨범 DB(song-db/) + 지난 공연 DB(lives/) — 전부
                             # Supabase 기반(아래 "곡 데이터" 참고).
                             # 첫 화면 카드는 두 묶음을 세로로: 아카이브(디스코
                             # 그래피·공연·활동 연혁·통계·블루레이·콜라보) /
                             # 플레이그라운드(라이브 참전 기록·퀴즈·퀴즈 통계).
                             # 퀴즈 카드 그림은 세트리스트의 물음표 우니구리
                             # (lives/artwork.ts UNKNOWN_COVER_SRC).
                             # 묶음 제목은 components/ZutopiaSectionTitle(퀴즈
                             # 페이지 묶음 제목도 같은 것).
                             # 한 줄 모바일·태블릿 2장, PC 4장 고정. 준비 중 카드는
                             # ZutopiaHubCard에 href={null}. href가 http(s) 바깥
                             # 주소면 새 창으로 연다(콜라보 → 공식 사이트 콜라보
                             # 페이지, 그림 public/assets/zutopia/components/collabo.webp). 카드엔 제목 + 한 줄
                             # 정보(meta, 넘치면 말줄임)만 — 모바일 카드 폭(약
                             # 150px)에 들어가게 짧게 쓴다.
      guide-link.ts          # 응원 가이드(/guide/[songId]) 존재 여부 조회 —
                             # song-db와 lives가 공유
      lives/                # 지난 공연 데이터(data.ts, Supabase 기반) + 공용
                             # 컴포넌트(SongLink.tsx, DefaultLiveContent.tsx,
                             # 상세 공용 머리 DetailHeader.tsx, 세트리스트 Setlist.tsx).
                             # 투어·공연 상세는 같은 뼈대: 머리(DetailHeader — 3:4 포스터(공연은 한 단계
                             # 크게) + 종류 점·이름과 내한 분홍 글자 + 한국어 제목 + 원제 · 아티스트, 오른쪽
                             # 정보 카드 — 투어는 기간·공연 횟수, 공연은 날짜·장소(지도 링크)·지역·공식
                             # 사이트, 맨 아래 음원/X 링크, 라벨은 한국어) → 본문 → 맨 아래 "공연 정보"
                             # (DetailExtras — Variation·추가 이미지). 세트리스트 곡마다의 특별 편성
                             # (note.variation — short·acoustic·jazz…)은 속이 빈 테두리 태그 "○○ ver."(태블릿
                             # 이상은 제목 바로 뒤, 모바일은 곡 줄 맨 아래 — LIVE_TAG_TONE.variation — 부가 정보라 색 없이, 색이 찬 태그와 모양으로 구분).
                             # 세트리스트 제목·둘째 줄은 모바일에선 말줄임 없이 줄바꿈, 태블릿 이상은 한 줄(SongLink). 본문만 형태에 따라: 투어·이틀 이상
                             # 단독 공연은 목록-상세 2단(TourOverview), 하루 공연·페스티벌은 "공연 세트리스트
                             # · n곡" 제목 줄 + 세트리스트 카드(날짜·장소는 머리에 있어 다시 두지 않음).
                             # tour_id가 있거나 slug가 투어 slug와 같은 lives는
                             # 투어에 종속된다 — 자기 상세 페이지 없이 투어
                             # slug를 공유하고(같은 slug가 여러 행이라 상세
                             # 라우트는 투어를 먼저 조회한다),
                             # 티켓·음원 링크는 tours 컬럼을 쓴다. 투어 상세(DefaultTourContent)는
                             # 한 번에 고른 것 하나만 보이게: 높이가 늘 같은 머리 — 포스터 3:4 고정 상자
                             # (TourPoster, 모바일 84×112·PC 96×128, 잘라 채움, 눌러서 원본) + 아티스트·
                             # 제목(특별 정보 — 첫 번째 내한 등은 제목 바로 위 분홍 굵은 글자 + 비행기 아이콘,
                             # 아래 줄은 영문 제목 · 아티스트), 같은 줄 오른쪽(모바일은 그 아래)에 정보 카드(기간·
                             # 공연 횟수·음원/X 링크 — 티켓 대신. 항목 한 줄씩·줄바꿈 없음, PC 최소 20rem에 글자가 길면 넓어짐,
                             # 기간은 tour-period.ts — 해가 같으면 연도는 맨 앞에만 "2023년 4월 20일 ~ 5월 31일")
                             # — 아래 목록-상세 2단(TourOverview.tsx):
                             # 왼쪽 "공연 일정"(TourDateNav — 맨 위 "공통 셋리"(날짜 줄과 같은 고르는 줄: 목록
                             # 아이콘 + "모든 공연 공통" + 꺾쇠) + "공연별" 도시 머리·날짜 줄(날짜·요일 줄바꿈 없음, DAY는
                             # 세트리스트와 같은 색 태그, 오른쪽 정렬 곡 수 열 + 꺾쇠 ›, 고른
                             # 줄은 분홍 바탕), 선택곡 미리보기·그림 없음. 오른쪽은 고를 때마다 살짝 올라오며 바뀌고
                             # (animate-content-in), 위가 화면 밖이면 그 맨 위로 스크롤. PC는 18rem 세로 목록(sticky — 날짜 줄이 한 줄에 들어가는 폭), 그 미만은 위에
                             # 가로로 넘기는 밑줄 탭 — tour-nav.ts stripLabels, 도시가 바뀔 때만 도시 이름 "오사카 4월 20일", 하루 여러 회차면 "3월 18일 2회차"),
                             # 오른쪽 고른 것 하나(투어 공통 세트리스트 또는 그날 세트리스트 — 제목 "공연
                             # 세트리스트" + 오른쪽 "← 공통 셋리", 카드 맨 위 보딩 티켓 띠 TourDateTicket(위 색 띠,
                             # 점선 칸 날짜·도시·공연장 한 줄 — 줄바꿈 없이, 칸마다 최소 100px, 공연장 칸이 남는 폭·넘치면 말줄임, 모바일은
                             # 날짜에서 연도 뺌, 아래 DAY/회차·개장/시작 시각, 아래 절취선) + 썸네일 + 목록). 투어 상세의
                             # 날짜·개수는 한국어("4월 21일 (금)", "15곡", "13회" — lib/ymd.ts formatKoreanMonthDay). 구역마다
                             # 카드 밖 같은 제목 줄(components/SectionHeader — 제목 · 오른쪽 개수·버튼 · 밑줄) +
                             # 카드 하나. 판 탭은 밑줄 탭만, 공통 셋리 카드 맨 위엔 같은 모양의 티켓 띠 TourSpanTicket
                             # (기간 · 공연 n회 · 지역 — 그 판을 따른 공연일, 도시는 날짜 순서대로 한 번씩 + 아래
                             # "n개 도시", tour-versions.ts versionSpan; 두 티켓 모두 components/TicketStrip — 칸 수 자유, 마지막 칸이 남는 폭). 선택곡 자리는 두 곡 이상이면 "n곡 ▾"로
                             # 접어 두고 누르면 곡·불린 곳(Setlist SlotSongs). 투어 상세의 세트리스트는 촘촘하게
                             # (Setlist dense — 커버·두 줄은 그대로, 줄 위아래 여백만 py-1(4px), 메들리 곡 줄도
                             # 같게). 공연 세트리스트(Setlist·비교 창)는 한국어 제목이 첫 줄, 원제 · 영어가 둘째
                             # 줄(song-db/song-title.ts setlistTitles — 곡 목록·곡 상세·앨범 수록곡·참전 기록도 같음). 고른 것은 주소 해시(#2023-04-21,
                             # 같은 날짜 둘째부터 -2 — lives/date-hash.ts, use-hash-selection.ts): 공유·
                             # 새로고침·뒤로 가기, 닫으면 고르기 전 기록까지 한 번에 뒤로(historyStep), 취소일·
                             # 모르는 해시는 무시. 해시가 없으면 공통 세트리스트, 공통이 없으면 첫 공연일
                             # (tour-nav.ts defaultSelectedId). "세트리스트 비교하기"(TourCompare.tsx — PC는
                             # 목록 아래, 그 미만은 공연 일정 제목 줄, 비교할 공연일이 둘 이상일 때만 — 취소일·
                             # 세트리스트 없는 날 제외, tour-compare.ts)는 공연일 A·B를 골라 나란히, A에만 =
                             # 빠짐, B에만 = 추가, 순서가 바뀐 곡 = 순서 변경(setlist-diff.ts matchSetlists —
                             # 판 도장과 같은 매칭, 기본 A·B는 고른 날과 바로 앞 공연일, 없으면 첫·마지막).
                             # Variation·추가 이미지는 맨 아래 "공연 정보"(둘 다 없으면 없음). 이틀 이상 단독
                             # 공연 상세도 같은 2단(TourOverview — 공통 세트리스트 제목은 "공통 세트리스트").
                             # 펼침의 이미지는 공연 상세와 같은 방식 — 포스터는 크게, 아이콘(포스터와
                             # 다를 때)·추가 이미지는 작은 목록. 공연일마다 카드를 두지 않고 목록 전체를
                             # 어두운 면 하나로(공연일 사이는 구분선), 펼친 영역은
                             # 목록 전체 폭의 옅은 바탕으로, 펼친 세트리스트도 카드 틀
                             # 없이(Setlist plain). 하루 공연도 연달은 공연도 같은 모양 —
                             # 같은 도시·공연장에서 연달은 공연일(같은 공연 행을 나눈 날,
                             # 또는 하루 차이 — lives/date-groups.ts groupTourDates)을
                             # 묶음 하나로(하루 공연은 한 날짜짜리 묶음), 묶음마다 도시
                             # 머리(TourDateGroupHeader: 도시만 크고 굵게·원어·내한 태그,
                             # 공연장, 왼쪽 아이콘(없으면 포스터) 3:4 그림 — 첫 날짜 줄
                             # 옆까지 걸침) + 그 아래 날짜 줄(TourDateRow: 도시 글자 칸에
                             # 맞춰 들이고 날짜끼리만 얇은 구분선, 날짜는 도시보다 두 단계
                             # 작게·요일·연도·회차 시각, DAY·선택곡은 색 태그 없이 흐린
                             # 글자, 오른쪽 끝 그날 곡 수 + 꺾쇠 — 투어 상세(고르기 모드)는 옆에서
                             # 열려 오른쪽 꺾쇠). 강조는 도시 > 날짜 > 부가 정보 순서로, 펼친(고른)
                             # 날은 날짜만 분홍색(고른 줄은 옅은 면도).
                             # 취소된 공연(lives.status = 'CANCELED')은 투어 일정과
                             # 공연 목록(getCanceledLiveEntries, 목록 화면만)에
                             # 회색 + 빨간 취소선(lives/surface.ts CANCELED_TEXT_CLASS)
                             # + "공연 취소" 태그로, 누를 수 없다. 상세·사이트맵·
                             # 검색·참전·통계는 ACTIVE만, 공연 수에서도 뺀다. 이틀
                             # 이상인 공연일 행(lives 한 행)은 날마다 한 행(DAY 1·
                             # DAY 2 태그)으로 나눠, 행·펼침 모두 그날 것만 보인다
                             # (live-days.ts splitTourDateByDay — 일차 없는 곡은
                             # 날마다, 취소된 공연일은 한 행, live_date가 있으면 그날
                             # 하루 행). 하루 여러 회차(lives.metadata.shows · 그날
                             # show_number)면 다시 회차마다 한 행(splitTourDateByShow —
                             # 회차 이름·개연 시각, 첫 회차 id는 그대로, 예: plugless
                             # 15:30·18:30). 투어 공통 곡도 날마다 번호가 다르면 날마다 한
                             # 줄(collapseRepeatedDays). 행 안엔 그날의 선택곡이 미리 보이고, 공통
                             # 곡은 위 "투어 공통 세트리스트"(TourCommonSetlist,
                             # TourDetail.setlists, 제목 "투어 세트리스트")에 한 번만 둔다 — 접지 않고
                             # 펼친 채(카드 안 제목 줄 없이 Setlist showHeading=false). 공연일마다 다른 곡이 들어가는
                             # 번호엔 "선택곡" 줄(그 자리에 들어간 곡마다 불린
                             # 도시·일차, 예: "서울 DAY 1")을, 그날 어느 공통 곡
                             # 바로 뒤에 불렸는지로 자리를 정해(공연일 번호가
                             # 밀려도 앞뒤 순서 유지) 공통 곡 사이 빈 번호에,
                             # 빈 번호가 없으면 "15-1"처럼 번호를 붙여
                             # 끼운다(빈 번호가 다 차면 마지막 빈 번호에 —
                             # 빈 2칸에 3곡이면 07·08·08-1). 티켓·세트리스트·공연일 행은 배경 위에서
                             # 읽히게 lives/surface.ts의 어두운 카드 면을 쓴다.
                             # 선택곡·DAY 1·DAY 2·ENCORE·내한 태그는 surface.ts의
                             # LIVE_TAG_CLASS/LIVE_TAG_TONE(알약·테두리 없는 옅은
                             # 면, 가이드 중요도 배지와 같은 결).
                             # 투어 세트리스트 판(tour_setlist_versions, 20261120010000):
                             # 투어 공통 행(setlists.tour_id)은 반드시 판(version_id)에
                             # 속하고, 판은 starts_on부터 다음 판 전날까지의 공연일에
                             # 적용된다. 중간에 순서·곡이 바뀌면 새 판(copy_tour_setlist_
                             # version으로 앞 판 복사 후 바뀐 줄만 수정 — Live debut는
                             # 복사 안 함), 그날만 다르면 공연일 행(그날만 빠진 곡은
                             # omitted = true), 날짜로 안 정해지는 공연일만
                             # lives.setlist_version_id. fixed 판 = 선택곡 없는 고정
                             # 세트리스트. 공연일의 판은 lives/tour-versions.ts
                             # versionForDate(직접 지정 → 공연 날짜(live_date 우선) 이전에
                             # 시작한 가장 늦은 판 → 첫 판, 이틀 이상 공연은 날마다
                             # versionsForDays — 양일이 다른 판일 수 있다) — 투어 상세(getTourBySlug)와
                             # 라이브 기록(live-history/units.ts)이 같이 쓴다. 공연일
                             # 세트리스트 = 그 판의 공통 행 + 그날 행(omitted는 그 곡을
                             # 빼는 표시라 곡으로 안 셈, 일차가 있으면 그날만), fixed 판은
                             # 그날 행이 없어도 commonOnly가 아니다 — 판이 fixed가 아니어도
                             # 그날 번호(공통 곡·커버곡, omitted를 뺀 뒤)가 1부터 빈 번호
                             # 없이 이어지면(앵콜도 이어 매김, hasTrackGap) 선택곡 자리가
                             # 없어 아는 날. 투어 상세의 투어
                             # 공통 세트리스트는 판마다(TourDetail.setlists) — 둘 이상이면
                             # 제목 줄 아래에 판 고르기 밑줄 탭(TourSetlistVersions — 이름만, 고른 판의
                             # 기간·첫–마지막 도시·횟수는 탭 아래 한 줄). 이름은
                             # 판의 label, 없으면 전반기·후반기(셋이면 중반기, 넷 이상
                             # "1기"…). 선택곡 자리는 그 판의 공연일로만. 공연일 행 꺾쇠 옆엔 그날
                             # 곡 수("23곡" — 누르면 세트리스트가 나온다는 표시, 세트리스트가 없으면
                             # 꺾쇠만).
                             # 투어 공연일 세트리스트는 투어 공통 곡
                             # (setlists.tour_id) + 그 공연일 곡(setlists.live_id)을
                             # track_number로 합치고, 공연일에만 있는 곡은
                             # "선택곡"(ztmy-sky 행 배경·태그, 앙코르는 ztmy-sun)으로
                             # 강조한다. 일차(day_number)가 있는 곡은 "DAY 1"(분홍)·
                             # "DAY 2"(보라) 배지로 일차를 표시한다(모든 날 같은 번호로 부른
                             # 선택곡은 일차 없이 "선택곡"만, 번호가 다르면 날마다 따로).
                             # 같은 곡이 투어 공통·공연일 양쪽에 있으면 공통 곡으로
                             # 한 번만, 번호는 공연일 쪽(그날의 실제 순서)을 따른다
                             # (data.ts mergeTourSetlist — 공연일 세트리스트를 전부
                             # 등록한 경우 번호가 겹치지 않게). 그날 행과 번호가 겹치는
                             # 공통 곡(빈 번호보다 선택곡이 많은 날 그날 곡만 넣은 경우)은
                             # 그날 행이 그 번호를 갖고 공통 곡을 그 번호부터 한 칸씩
                             # 뒤로 민다(lives/track-shift.ts — 본편·앙코르를 한 줄로,
                             # 여러 날 공연은 날마다 따로, 통계 units.ts도 같은 규칙). 이틀 공연을 날마다
                             # 통째로 등록했으면 날마다 같은 번호로 부른 곡은 한 줄로
                             # 합치고(투어 공통 곡은 날마다 번호가 다르면 날마다 한 줄,
                             # 같은 날 안에선 가장 많이 쓰인 번호 — 동점이면 모든 날
                             # 기준, 그래도 같으면 작은 번호) 나머지는 날짜별로 남긴다
                             # (collapseRepeatedDays).
                             # lives/tours.metadata.visited("first"/"second"…)가
                             # 있으면 내한 공연 — visit.ts가 파싱하고, 상세는
                             # 머리(DetailHeader) 제목 위 줄에 공연 종류(점 + 한국어 이름) 옆 분홍 굵은 글자
                             # "✈ n번째 내한",
                             # 목록 카드는 마젠타 테두리 + 그림 위 같은 태그로
                             # 강조한다(둘 다 LIVE_TAG 모양, 알약 없음). 내한 색은
                             # 홈의 내한 색과 같은 마젠타(노랑은 ENCORE 전용).
                             # 공연 종류는 투어(tours)·페스티벌(FESTIVAL)·콘서트
                             # (그 밖의 모든 lives.type) 세 가지 — types.ts의
                             # ZutopiaEntryType/ENTRY_TYPE_DOT을 목록 필터·카드·
                             # 통계·티켓 배지가 같이 쓴다(허브 카드 요약만 투어 /
                             # 그 밖 공연 두 덩어리로 센다)(투어 하늘, 페스티벌
                             # 보라, 콘서트 분홍). 목록 카드는 그림 왼쪽 위에 종류
                             # 태그(종류 색으로 꽉 찬 면) → 내한 태그 순으로 얹고,
                             # 그림 아래 글자는 원제·한글 제목·날짜·도시 세 줄.
                             # 목록은 카드/리스트 보기를 전환할 수 있고
                             # (useListViewMode — localStorage, 정적 HTML은 항상
                             # 카드), 리스트 보기는 작은 썸네일 + 오른쪽 태그 한 줄(줄마다 카드 없이 구분선 줄, 내한은 태그로만).
                             # 두 보기 모두 한국어 제목이 첫 줄(굵게), 원제가 둘째 줄(흐리게).
                             # 필터는 곡 목록과 같은 한 줄 툴바(FilterToolbar — 묶기·보기 밖에, 형식·연도·
                             # 온라인은 "필터 n"으로 펼치는 FilterPanel, 오른쪽 "n개"). 형식 칩은 종류 색
                             # 점·개수, 고르면 종류 색, 해당 없는 칩은 disabled. 필터를 건 동안만 패널
                             # 오른쪽 위에 필터 초기화. 연혁(종류 켜고 끄기)은 줄이 하나뿐이라 카드 없이
                             # 칩 한 줄. 참전 기록의 성불/성불 대기는 필터가 아니라 목록 카드 머리의 밑줄
                             # 탭 둘(이름 + 큰 숫자, 정렬 설명·마지막 라이브 버튼).
                             # 곡 수는 탭에만 두고 첫 화면 요약 카드는 참전 횟수·성불률만
                             # (같은 숫자가 두 번 보이지 않게).
                             # 성불한 곡의 들은 공연일은 행 밑 Popover(한 번에 하나,
                             # 목록 배치를 바꾸지 않게 카드에 overflow-hidden 금지).
                             # 카드 면은 zutopia/surface.ts의 ZUTOPIA_SURFACE_CLASS
                             # (어두운 면, 순수 모듈) — 필터 카드·참전 요약 카드·
                             # 목록 카드·통계 카드가 같이 쓴다.
                             # 공연 상세는 PC에서 max-w-4xl(목록 1440px과 폭 차이
                             # 완화).
                             # 화면 전환: 다른 페이지와 같이 내용이 서서히 나타난다
                             # (ZutopiaScrollArea가 경로가 바뀔 때마다 EntranceFade의
                             # replayKey를 바꿈). 공연 목록↔상세(isPosterHop)만 키를
                             # 그대로 둬서 건너뛰고(상세→상세는 페이드), 그 사이엔 공연
                             # 그림↔상세 포스터가 posterTransitionName(View
                             # Transition share="morph")으로 이어진다. 스타일은
                             # globals.css(.morph, 동작 줄이기면 끔).
                             # 필터 결과·드로어 내용은 key + .animate-content-in.
                             # 하루 여러 회차: 날마다 회차 수 = lives.metadata.shows에
                             # 적힌 회차 · 그날 세트리스트 show_number 중 큰 쪽(2회
                             # 이상일 때만, 이름 없으면 "N회차"). metadata.shows는 이름
                             # 배열(매일 같음) 또는 [{day, show, label, show_open, show_start}]
                             # (날마다 다르게, 시각 show_open·show_start "HH:MM") — lives/shows.ts.
                             # setlists.show_number는 1부터, 비면 그날 모든 회차. 공연일 = 날짜 × 회차, 체크 키는 첫 회차 "id:날짜",
                             # 둘째부터 "id:날짜:2"(예전 체크 유지). 공유 코드는 첫
                             # 회차들이 앞 비트, 둘째 회차부터 그 뒤(예전 코드 호환).
                             # 표기는 lives/shows.ts의 formatDayShow("DAY 1 昼の部").
                             # 세트리스트 줄엔 번호 옆에 곡 커버(LiveSetlistEntry.cover —
                             # lives/data.ts getSongCovers가 곡 목록의 getSongCoverSrc 규칙
                             # 그대로, SongLink artwork, 곡 목록과 같은 displayWidth 44로
                             # 받아 변환 파일을 함께 쓴다). 커버가 아예 없는 곡(커버곡 등)은
                             # 우니구리 물음표 그림(lives/artwork.ts UNKNOWN_COVER_SRC, 점선
                             # 테두리),
                             # 선택곡 자리는 들어간 곡들의 커버를 같은 칸 안에 겹쳐서
                             # (같은 그림은 한 장, 최대 3장 — stackedCovers).
                             # 투어 세트리스트 판을 고르면 달라진 곡의 제목 아래에 도장
                             # (SetlistChangeLine, lives/setlist-diff.ts — 티켓 검표 도장처럼
                             # 테두리만 있는 사각형을 살짝 기울여, 잉크는 추가 초록·제거
                             # 빨강·순서 변경 흰색 계열, 찍히는 움직임 animate-stamp-in,
                             # 옆에 시기·상세 "후반기부터"·"전반기 13번 → 후반기 17번") — 그 판에 있는 곡에만 붙는다. 뒤 판은 앞 판과 비교해 추가·순서 변경,
                             # 첫 판은 다음 판과 비교해 제거·순서 변경(도장은 간결하게, 시기는 옆 글자로).
                             # 변화는 늘 앞 판 → 뒤 판이라 두 탭이 같은 말로 적는다.
                             # 그 판에 줄이 없는 곡은 표시하지 않는다. 번호 대신 곡 순서를
                             # 비교해(최장 공통 부분열) 번호만 밀린 곡은 표시하지 않고,
                             # 고정곡이 일부 공연의 선택곡이 되면 공통 세트리스트에선 제거.
                             # 메들리(setlists.note의 type "medley", song_id 없이 title +
                             # song_ids)는 한 번호의 묶음으로 — 머리 줄(번호·"메들리"·곡
                             # 수·태그) 아래 곡마다 커버·제목·응원 가이드(Setlist MedleyRows,
                             # lives/medley.ts). 곡 수는 안에 든 곡을 모두 센다
                             # (setlistSongCount). 활성 곡이 하나도 없으면 줄을 뺀다.
                             # 라이브 기록·통계는 메들리를 곡마다 한 행으로 펴서
                             # (expandMedleyRow, 번호는 1, 1.25, 1.5 …) 공연 횟수·첫 곡·곡
                             # 순서·이어 부른 곡에 보통 곡처럼 세고, 커버곡 기록엔 넣지 않는다.
                             # 세트리스트 메모 setlists.note: arrange(편곡)·info(덧붙임,
                             # "Short ver.")는 곡 아래 한 줄(" · "로 이음) — info가
                             # "Live debut"면 대신 제목 앞 마젠타 "[첫 공개]"(투어는
                             # 첫 공개를 공연일 행이 아니라 그 곡이 처음 들어간 판의
                             # 투어 공통 행에 단다 — 공통 행이 없는 선택곡만 공연일
                             # 행에),
                             # info에 "cover"가 들어가면 제목 앞 하늘색 "[커버송]".
                             # 커버곡 행은 song_id 없이 note.title·title_kr(제목 오른쪽 괄호)·original_artist —
                             # lives/data.ts normalizeSetlistRows가 가짜 곡(id
                             # "cover:제목")으로 바꾸고, 라이브 기록·통계·검색은 곡이
                             # 연결된 행만 센다(통계의 "가장 많이 부른 커버곡"만 따로).
                             # 곡 DB에 있는 커버(유심론·프론트 메모리 — 협업·트리뷰트 음원)는
                             # song_id로 연결하고 note엔 type "cover"·original_artist만 —
                             # 곡으로 세면서 세트리스트엔 [커버송]·원곡 가수(isCoverNote).
                             # 괄호 원제는 첫 줄과 다를 때만(song-title.ts coverTitleSuffix).
                             # variation(코너 이름)은 테두리 태그 "값 ver."(태블릿 이상 제목 뒤, 모바일 곡 줄 맨 아래).
                             # 미공개곡(songs.metadata.unrelease)은 "미공개" 태그
                             # (LIVE_TAG_TONE.unreleased, 흰 계열 — DAY·선택곡·
                             # ENCORE 색과 겹치지 않게).
                             # 이틀 이상 단독 공연(투어·페스티벌·출연일 있는 공연
                             # 제외)은 live-days.ts의 splitLiveDays로 투어 상세와
                             # 같은 모양 — 모든 날 부른 곡 = 공통 세트리스트
                             # (TourCommonSetlist, 번호는 첫날), 날마다 공연 일정 한
                             # 줄(TourDateNav, DAY 태그), 그날만 부른 곡은 선택곡.
                             # 온라인 공연(region·live_venue = "online")은 lives/region.ts의
                             # ONLINE_LABEL("온라인 라이브")로 — splitRegion·displayVenue가
                             # 바꿔 주고, 상세 정보 카드는 지역 줄·지도 링크를 뺀다. 공연 목록
                             # 카드는 도시 글자 없이 그림 위 해(sun) 색 "온라인" 태그(entry.online) —
                             # 종류 태그(콘서트·페스티벌) 대신. 목록 필터 "온라인: 제외" 칩.
                             # 필터 카드는 거르기(형식·연도·온라인 — 결과 수가 바뀜,
                             # 필터 초기화 대상)와 보여주기(정렬·보기)를 선으로 나눈다. 공연일(LiveUnit.online)은 live-history의
                             # inPersonUnits로 걸러 통계엔 현장 공연만 — 참전 기록은
                             # 온라인 라이브도 체크한다(고르는 목록 지역 자리에 "온라인
                             # 라이브", 영수증 지역은 "온라인"이고 지역 수엔 안 셈) —
                             # 곡별 라이브 횟수·마지막 라이브는 온라인도 세고, 연혁은
                             # 온라인 공연을 그리되 공연 횟수엔 넣지 않는다.
                             # 상세 머리 정보 카드(DetailHeader): "공식" 줄 = lives.official_url(도메인 링크,
                             # 새 탭 — tours엔 컬럼 없음), "장소" 줄은 lives.venue_url이 있으면 지도 링크,
                             # 맨 아래 metadata의 spotify·youtube_music·apple_music·twit 아이콘 버튼
                             # (live-metadata.ts). metadata.variation은 맨 아래 "공연 정보"의 Variation 줄.
                             # 공연별 수동 콘텐츠가 필요하면 lives/<슬러그>/
                             # content.mdx를 만들어 [slug]/page.tsx의
                             # CONTENT_BY_KEY에 등록한다(선택 사항).
                             # 상세 메타데이터: 대표 주소(canonical)·OG·twitter를
                             # 공연마다(포스터 → 아이콘 → 사이트 OG, DB의 빈 문자열은
                             # ||로 거름; 설명엔 아티스트 이름) — alternates는
                             # seo.ts pageAlternates(피드 링크 포함), 포스터가 대부분
                             # 세로라 twitter 카드는 summary. 오프라인 단독 공연은
                             # MusicEvent JSON-LD(lives/json-ld.ts — 페스티벌은
                             # live_date 하루, 장소는 원어, 나라는 ISO 코드).
      song-db/              # 곡/앨범 DB 조회·정렬·표시 로직 (Supabase 소스)
                             # 곡 목록 정렬: 앨범·발매일·편곡(arranger)·MV 감독
                             # (movie_director) — 사람별 묶음은 groupSongs의 groupByPeople
                             # (여럿이면 각자 묶음, 곡 많은 순, "정보 없음" 맨 뒤).
                             # 필터 "MV: 있는 곡만"(music_video_url) 켜고 끄는 칩,
                             # "협업: 협업곡 빼기"(metadata.collab — 피처링·트리뷰트·
                             # 타이업 등 직접 발표하지 않은 곡, 기본은 보여 주고
                             # 목록·상세에 "협업" 칩, 상세 표에 출처 문구).
                             # 목록 위는 한 줄 툴바(components/FilterToolbar — 곡·공연·앨범): 자주 바꾸는
                             # 묶기·순서·보기·커버는 밖에(ToolbarSelect 고르기 상자·순서 버튼·보기 칩), 결과 수가
                             # 바뀌는 필터는 "필터 n" 버튼으로 펼치는 SortFilterBar.tsx의
                             # FilterPanel — filters(무엇을: 결과 수가 바뀌는 줄) / display
                             # (어떻게: 정렬·순서·보기·커버) 두 구역을 같은 자리·모양으로
                             # (사이에 선, display는 태블릿 이상 한 줄), onReset을 넘기면
                             # 필터를 건 동안 오른쪽 위 "필터 초기화". 켜고 끄는 칩 줄은
                             # FilterToggleRow. 새 옵션은 맞는 구역에 줄 하나만 더한다.
                             # 툴바 밖 / 필터 패널 — 공연: 묶기·보기 / 형식·연도·온라인, 곡: 묶기·순서 /
                             # 곡·MV·협업·보기(마지막 라이브), 앨범: 묶기·순서·커버 / (없음 — "필터" 버튼도
                             # 없음). 오른쪽 끝에 결과 수(n개·n곡·n장).
                             # 곡 목록 화면: 묶음마다 띠(SongGroupBand — 면 없이 아래 밑줄만, 앨범은
                             # 56px 정사각형 커버(띠 높이 기준, 띠가 높아지면 세로 가운데) + 왼쪽 제목(한국어 / 원제 · 영어,
                             # 잘리지 않고 줄바꿈) + 오른쪽 앨범 정보(발매일 / 정규 n집 · n곡)) + 곡 줄(카드
                             # 없이 구분선만, 한 열, 줄 높이 맞춤, 제목에 글자 그림자). 앨범으로 묶으면 곡 줄엔 커버 대신 수록 번호
                             # (albumTrackLabels — 디스크 2장 이상이면 "2-01"), 다른 묶음은 커버.
                             # 곡 제목은 한국어가 첫 줄(가장 굵게), 원제 · 영어가 둘째 줄(setlistTitles,
                             # 둘 다 자르지 않고 줄바꿈), 둘째 줄 앞에 미공개·협업 배지, PC는 폭이 남으면
                             # 둘째 줄을 첫 줄 옆에. MV·가이드
                             # 자리는 없어도 비워 열을 맞춘다. "마지막 라이브" 보기를 켜면 곡 줄 아래
                             # 두 줄: 경과 태그 + 공연명(굵게, 잘리지 않고 줄바꿈) / 날짜 · 도시(흐리게) —
                             # 글자는 모두 14px, 위계는 굵기·밝기로. 태그 색은 경과 단계(live-history/
                             # summary.ts liveRecency — 90일 이내 마젠타 · 1년 이내 옅은 분홍 · 그 이상
                             # 회색, 1년 넘으면 공연명도 흐리게), 표기는 formatLiveAgo(1년 넘으면 "7년 7개월 전").
                             # PC는 왼쪽 묶음 목차(화면에 고정,
                             # 지금 보는 묶음 분홍 — use-active-section.ts, 누르면 그 묶음으로).
                             # 줄 모양은 공용
                             # FilterRow/FilterChip. "원곡·발매곡" 판별은
                             # song-metadata.ts의 isCountableOriginal 하나
                             # (통계 곡 기록 — 어레인지·미공개·협업곡 제외).
                             # 참전 기록은 라이브(온라인 포함)에서 한 번도 안 부른 협업곡만
                             # 들은 곡엔 넣고 "못 들은 곡"·성불 수·성불률엔 안 넣는다
                             # (AttendanceSong.collab, isExemptCollab). 부른 적 있는
                             # 협업곡(유심론·프론트 메모리)은 보통 곡처럼. 첫 화면 곡 수는
                             # 미공개곡만 뺀 수(협업곡·어레인지 포함,
                             # getReleasedSongCount), 연혁엔 협업곡을 "협업" 태그로
                             # 남긴다. 어레인지 버전은 원곡의 collab을 물려받는다
                             # (song-db/data.ts resolveDisplaySong).
      quiz/                 # 퀴즈 허브(/zutopia/quiz) — 위부터 연습하기(난이도
                             # 4단계 즛응애·즛뉴비·즛청년·즛할배, 막대 네 칸으로
                             # 단계 표시) / 실전 테스트 / 모의고사(갤러리 구글폼
                             # 링크, 1회부터 위, 새 창) — 구역마다 SectionHeader + 카드 한 장(안은 구분선
                             # 줄, 단계·회차마다 카드 없음), "준비 중"은 제목 줄 오른쪽에 한 번. 출제자·회차별 공개 글은
                             # 출처 페이지(/credits#mock-exam, Credit.links)에 두고
                             # 퀴즈 페이지엔 그리로 가는 "출처" 링크만. 출처 카드는
                             # "출처 : 즛토마요 마이너 갤러리 - 모의고사" / "출제자 :
                             # 포재앙아웃" 두 줄 + 회차별 글 링크. 연습·실전은 문제가
                             # 없어 disabled 버튼 + "준비 중"(QuizSoonChip).
                             # 난이도·모의고사 목록은 data.ts에 코드로 둔다 —
                             # 새 모의고사는 MOCK_EXAMS 끝에 더한다.
      stats/                # 통계(/zutopia/stats). data.ts가 빌드 때 공연일
                             # (getLiveHistory)·곡·앨범·투어를 모아 compute.ts
                             # (순수 함수·테스트)로 기록을 다 계산하고, 화면
                             # (StatsView)엔 글자로 정리된 순위 줄만 내린다.
                             # 공연일 1개 = 1회, 세트리스트를 모르는 공연일(없거나 투어
                             # 공통 곡만 있고 번호에 빈 자리가 있는 날 — LiveUnit.commonOnly, has-setlist.ts
                             # hasSetlist)은 곡·공연 기록에서 빼고 횟수·장소·공백엔
                             # 넣는다 — 다만 투어 공통 곡만 있는 날도 그 공통 곡은
                             # 불렀으니 그 곡에 한해선 아는 날(knowsSong, 곡마다
                             # SongStat.known). 맨 위 요약(buildStatSummary)의
                             # 세트리스트 확보율엔 세트리스트가 있는 날(선택곡을
                             # 모르는 날 포함)을 넣고, 세트리스트가 없는 날(songIds 없음)이
                             # 있을 때만 확보율 칸 아래 "세트리스트를 모르는 공연 N회"
                             # 버튼으로 목록(옆 창, stats.json)을 연다. "모르는 구간"(그 곡을 불렀는지 모르는
                             # 공연일 + 공연일이 하나도 없는 투어 기간)을 사이에 둔 첫
                             # 라이브·데뷔·첫 공개·공백 끝 부활은 빼고, 연속은 끊는다 —
                             # 공연일은 날짜 순 자리로 판정해 같은 날 다른 회차도 잡고,
                             # 첫 라이브는 발매일·첫 라이브 중 이른 날의 90일 전부터
                             # 살핀다. 공연 공백엔 빈 투어 기간을
                             # "공연이 있던 때"로 넣는다. 참가율 = 발매 후 세트리스트
                             # 있는 공연일 중 부른 비율 — 순위는 공연일이 적은 곡을
                             # 낮게 보정한 Wilson 하한(wilsonLowerBound — 보정값 그대로
                             # 비교해 보이는 %가 다른 곡이 공동 순위가 되지 않게).
                             # 공백 끝 부활은 일수와 건너뛴 공연일 수(세트리스트 있는
                             # 공연일)로 따로 잰다. 종류는
                             # 공연 목록과 같은 투어·페스티벌·콘서트. 페스티벌은
                             # 연도 표기를 뗀 이름, 공연장은 괄호를 뗀 원어 이름으로
                             # 묶는다. 페이지엔 기록마다 앞 5줄만(previewSections),
                             # 전체 순위표는 /zutopia/stats.json(force-static
                             # route.ts)을 "전체 순위 보기"에서 받아 SidePanel에.
                             # 맨 위 요약 줄(buildStatSummary — 공연일·세트리스트
                             # 확보율·부른 곡·해외 공연)은 같은 입력(getStatInput)으로,
                             # 세트리스트가 없는 공연 목록은 stats.json의
                             # MISSING_SETLIST_RECORD_ID 키로 싣고 옆 창에.
                             # 전체 순위표는 검색(10줄 이상)·열 정렬(table-sort.ts —
                             # 화면 글자에서 날짜·첫 숫자를 다시 읽고 "–"는 맨 뒤),
                             # 모바일은 표 대신 구분선 줄(칸 이름: 값) + 정렬 칩 줄. 화면은 카드 최소화:
                             # 요약은 카드 한 장의 칸(지표 띠 — 칸마다 오른쪽·아래 선 + 격자 -mr-px -mb-px로
                             # 바깥 선은 카드가 잘라 냄), 구역 고르기는 밑줄 탭, 구역마다 SectionHeader + 기록마다
                             # 카드(각자 독립된 기록이라 카드 유지). 기록 카드 위계: 대표 값(가장 크게, 마젠타) >
                             # 1위 이름(굵게) > 기록 제목(작은 흐린 라벨) > 2~5위 > 덧붙임, 설명 줄은 카드에
                             # 없음(옆 창 부제), 빈 자리를 미리 잡지 않음(그림·아랫줄·덧붙임·2~5위·막대는 있을
                             # 때만, 같은 줄 카드 높이는 격자가 맞추고 "전체 순위 보기"는 맨 아래),
                             # 옆 창의 연도별 흐름은 상자 대신 아래 구분선, 체크 전 "내 기록" 안내는
                             # 카드 없이 한 줄. 기록마다
                             # 공유 주소 /zutopia/stats#기록id — 옆 창을 열면
                             # replaceState로 붙이고 닫으면 떼며, 그 주소로 들어오면
                             # (hashchange 포함) 그 기록 창을 연다. 창 안 ShareButton.
                             # 구역은 곡·세트리스트·앨범·공연·장소. 세트리스트 구역
                             # (setlistRecords)은 곡 순서를 아는 공연일로 정규 셋리 막곡
                             # (앵콜 전 마지막, 모든 공연일)·앵콜 막곡(앵콜이 있던 날만), 정규 셋리 평균 위치(5회 이상), 이어 부른 두 곡
                             # (본편·앵콜 안에서만, 이어 부른 투어·공연 수로 — 투어는
                             # 하나로 쳐 고정 세트리스트 하나가 1위를 덮지 않게, 2곳
                             # 이상), 다른 버전, 커버곡(한글
                             # 제목 note.title_kr). 투어 비교(공연 구역)는 세트리스트를
                             # 아는 공연일로 고정률(모두 부른 곡 ÷ 평균 곡 수)·바뀐
                             # 곡(2회 이상 확인)·신곡 비중(그날 기준 발매 1년 안 + 발매
                             # 전·미공개곡). 라이브 첫 공개도 미공개곡을 센다.
                             # 최근 흐름(곡 구역)은 세트리스트를 아는 마지막 공연일까지
                             # 1년(최근)과 그 전의 참가율 차이(%p, 양쪽 5회 이상).
                             # 미공개곡(원곡)은 곡 순위엔 안 넣고 unreleasedSongs로
                             # 넘겨 "가장 많이 부른 미공개곡"에만. 해마다 가장 많이
                             # 불린 앨범(줄 = 해, 최신 먼저), 수록곡 평균 참가율로 가르는
                             # 앨범(한 번이라도 부른 비율은 거의 다 100%라 쓰지 않는다),
                             # 내한 공연(country "한국")에서 유독 자주 부른 곡(내한
                             # 참가율 − 그 밖 참가율, 한국 공연일 3회 이상 — 장소 구역).
                             # 거의 모든 줄이 같은 값으로 묶이는 기록은 두지 않는다.
                             # 카드는 격자(auto-rows-fr — 모든 줄 같은 높이)에 고정 틀:
                             # 제목·설명 한 줄, 1위 이름 두 줄 자리·아래 줄·설명 한 줄,
                             # 2~5위는 늘 네 줄 자리(모자라면 빈 줄), 넘치면 말줄임.
                             # 돋보이는 건 1위 대표 값의 숫자 하나(본문 서체를
                             # 크고 굵게 — 로고 서체는 일본어 조각 @font-face가 CSS에
                             # 통째로 실려 무겁다). 2~5위엔 1위 대비 막대(많은 순 기록만,
                             # StatRecord.bars false면 없음), 맨 아래
                             # 전체 폭 "전체 순위 보기" 줄. 카드 설명(description)은
                             # 무엇을 쟀는지만 짧게, 자세한 기준(detail)은 옆 창 부제로.
                             # 맨 위 "내 기록"(MyStats)은 참전 기록 체크가 있을 때만
                             # /zutopia/stats-me.json(공연일별 곡·곡별 횟수·참가율,
                             # my-stats.ts buildMyStatsData)을 받아 브라우저에서 센다
                             # (summarizeMine — 다녀온 공연일, 들은 곡, 희귀곡, 못 들은
                             # 인기곡). 체크가 없으면 참전 기록으로 가는 한 줄만.
                             # 희귀곡은 전체 횟수가 아니라 발매 후 참가율의 보정
                             # 상한(wilsonUpperBound) 낮은 순 — 매번 부르는 신곡이
                             # 앞에 오지 않게. 곡 옆엔 "참가율 N% · 전체 N회".
                             # 1위의 연도별 미니 막대(StatRecord.trend)는 카드가 아니라
                             # 전체 순위 창 위쪽에(카드 높이를 흔들지 않게). 기록의
                             # trendFor(1위 key)로 1위 하나만 계산 — 분홍 한 색, 빈 해는
                             # 바닥선, 가리키면 그 해 값, 화면 읽기용 목록(sr-only).
                             # 동점은 같은 순위. LiveUnit의 통계 전용 필드(장소·
                             # 나라·첫 곡·앵콜·본편/앵콜 곡 순서·버전(note.variation)·
                             # 커버곡(곡 없는 행의 note.title, 따로 조회))는
                             # 클라이언트로 넘길 때 toClientUnit으로 뺀다(commonOnly도).
                             # 참전 기록 체크 목록은 세트리스트가 없는 날만 "세트리스트
                             # 준비 중"으로 표시한다. 세트리스트
                             # 메모 읽기는 lives/setlist-note.ts parseSetlistNote 하나.
      search/               # 첫 화면(/zutopia) 통합 검색. data.ts가 빌드 때 곡·
                             # 앨범·공연 + 곡별 세트리스트 연결(공연일은 투어로
                             # 묶음)로 인덱스를 만들고, search.ts가 브라우저에서
                             # 찾는다 — 곡이 걸리면 그 곡이 실린 앨범과 그 곡을
                             # 부른 공연도 "관련" 결과로 함께 보여준다(더 보기
                             # 없이 전부, 공연은 시작 연도별로 묶어 최신부터). 결과는 태블릿 이상은 검색창 바로
                             # 아래 드롭다운(배경막 없음, 바깥 클릭·Esc로
                             # 닫힘), 모바일은 카드 자리에 그대로. 검색어는
                             # 주소 ?q=에 둔다(뒤로가기·공유 유지).
                             # 하위 페이지는 헤더 검색 버튼·"/"·⌘K로 여는 검색 창
                             # (ZutopiaSearchDialog). 인덱스는 페이지에 싣지 않고
                             # 빌드 때 만든 /zutopia/search-index.json(force-static
                             # route.ts)을 처음 열 때 한 번 받는다. 검색창
                             # (SearchField)·결과(SearchResults, 일치 글자는
                             # findMatchRanges로 마젠타 면)는 첫 화면과 창이 같이 쓴다.
                             # 열림 상태는 search-dialog-store, 버튼은
                             # ZutopiaSearchButton, 창 본체는 SiteHeader가 dynamic으로
                             # (다른 페이지 번들에 안 들어가게). 창의 여닫힘·포커스는
                             # SidePanel과 같은 lib/use-presence·use-dialog-focus.
                             # 곡·앨범 드로어(SongDbDrawer)도 같은 두 hook을 쓰고
                             # (trapOutside false — 포커스가 창 밖이면 Tab을 가로채지
                             # 않음), 열린 채 다른 카드를 눌러 내용만 바꾸는 비모달
                             # 동작 때문에 SidePanel과는 컴포넌트를 따로 둔다. hook은
                             # 닫을 때 포커스 되돌리기를 한 프레임 미루고(React-DOM
                             # restoreSelection이 닫히는 창 안으로 다시 가져가서), 그
                             # 사이 다른 곳을 눌렀으면 되돌리지 않고, 기다리는 사이 다시
                             # 열리면(StrictMode 등) 취소하고 처음 연 요소를 이어받는다.
                             # 보이는 요소만 Tab 순환, 키는 포커스가 든 창이(어느 창에도
                             # 없으면 맨 위 창이) 처리, 한글 조합 중이거나 창 안 요소가
                             # preventDefault한 Esc는 창을 닫지 않는다(검색칸은 글자가
                             # 있으면 Esc로 글자만 지운다 — SearchField·순위표 검색칸).
                             # 창 본체는 tabIndex -1(안을 눌러도 포커스가 창에 남게),
                             # 닫힌 드로어는 inert. SidePanel 폭은
                             # size — default(목록) 544·640px, wide(통계 순위표)
                             # 576·704·832px.
                             # "열린 창이 있는지"는 lib/open-modal의 hasOpenModal
                             # (닫혀도 DOM에 남는 드로어는 aria-hidden으로 제외).
      (스크롤)              # ZUTOPIA는 모든 페이지가 스크롤 박스 하나
                             # (ZutopiaScrollArea)를 같이 써서, 경로가 바뀌면
                             # 항상 맨 위로 되돌린다(쿼리만 바뀌는 드로어는 제외).
                             # 예외로 공연 목록은 상세에서 돌아오면(뒤로가기·
                             # 헤더 공연 탭) 필터와 스크롤 위치를 복원한다
                             # (LiveListView — 초기화 뒤에 돌아서 덮어씀). 상세에서
                             # 새로고침해 목록이 전체 로드로 열려도, 첫 화면을
                             # 그린 뒤 저장값을 적용해 복원한다.
      nav.ts                # 헤더의 즛토피아 구역 이동(곡·앨범·공연·참전·연혁·통계) 항목.
                             # 헤더가 클라이언트라 registry.ts를 못 써서 따로
                             # 둔다 — 카테고리를 더하면 여기도 더한다. 곡·앨범
                             # 페이지 본문엔 따로 탭을 두지 않는다(헤더와 중복).
  components/               # 여러 기능이 공유하는 전역 컴포넌트
    mobile/                 # 모바일 전용 전역 컴포넌트
    icons/                  # 커스텀 SVG 아이콘 (외부 아이콘 라이브러리 미사용)
    TicketStrip.tsx          # 보딩 티켓 띠 — 위 색 띠 + 점선 칸(라벨 · 값 · 아래 흐린 줄) + 아래 절취선.
                             # 카드 맨 위에(투어 상세 세트리스트, 공연 정보 머리). 칸마다 최소 100px.
    SectionHeader.tsx        # 구역 제목 줄 — 카드 밖 제목(왼쪽) · 흐린 개수·버튼(오른쪽) · 밑줄,
                             # 글자 그림자. 구역마다 "이 줄 + 카드 하나"(투어 상세, 공연 정보).
    SiteHeader.tsx           # 하위 페이지(guide·slam·info·zutopia) 공용 헤더.
                             # 태블릿 이상: 왼쪽 [로고(메인 링크) │ ‹ 페이지 이름
                             # (그 페이지 첫 화면 링크, 최상위 이름만)] + 오른쪽
                             # 페이지 전용 내비게이션(info 탭 / 즛토피아 구역
                             # 이동 — 즛토피아 첫 화면·가이드·슬램은 없음).
                             # ‹(뒤로가기)는 로고가 움직이지 않게 페이지 이름 앞,
                             # 면·테두리 없는 아이콘(GHOST_ICON_BUTTON_CLASS).
                             # 주소를 한 단계 위로(공연 상세 → 공연 목록, 목록 →
                             # ZUTOPIA, 가이드·슬램 곡 상세 → 곡 목록). 위가
                             # 메인이면 없음. 이 규칙(site-pages.ts의
                             # getParentPage)을 모바일 상단 바(MobileHeader)의
                             # 뒤로가기도 같이 쓴다 — 브라우저 기록이 아니라 한
                             # 단계 위로(바로 전 페이지가 그 위 페이지면 기록을
                             # 한 칸 되돌림), 위가 메인인 최상위 페이지엔 없음.
                             # 즛토피아 본문엔 제목·설명·뒤로가기를 두지 않고
                             # 화면에 안 보이는 h1(sr-only)만 둔다(상세 페이지는
                             # 자기 제목이 h1). 목록 합계 개수는 두지 않는다.
                             # 모바일은
                             # 상단 바(MobileHeader) 아래 한 줄로 내비게이션만.
                             # 페이지 이름은 site-pages.ts 한 곳에서 — 모바일 상단
                             # 바도 가운데에 같은 이름(로고는 메인에서만, 출처
                             # 페이지는 "출처") — 가운데 로고·이름(곡 상세면 곡
                             # 제목 자리)을 누르면 메인으로. 상단 바 가운데 글자(페이지 이름 ↔
                             # 곡 제목)가 바뀔 땐 0.2초 동안 엇갈려 사라지고
                             # 나타난다(mobile/header-title-transition.ts).
                             # 헤더 탭은 버튼 면 없이 글자 색 + 마젠타 밑줄
                             # (HEADER_TAB_CLASS / ACTIVE_HEADER_TAB_CLASS).
                             # 모바일 상단 바 가운데는 어느 페이지든 로고다.
                             # 로고가 메인 링크라 하위 페이지 본문엔 "홈으로"
                             # 버튼을 두지 않는다(출처 페이지는 헤더가 없어 유지).
                             # 헤더 높이(4rem)는 가이드·슬램 패널 높이
                             # calc(94vh-4rem)에 들어가 있다.
    PageScrollBody.tsx       # 스크롤 페이지(/info, /credits, /zutopia) 공용
                             # 안쪽 레이아웃 — 콘텐츠 + <Footer inline />
                             # 배치를 한 곳에서 관리 (아래 "페이지 스크롤 +
                             # Footer" 참고)
  data/                     # 사이트 전역 데이터 (특정 기능에 속하지 않음)
    artist.ts               # 아티스트 정보
    event.ts                # 공연 정보
    social-links.ts         # 소셜 링크
  i18n/                     # 다국어 — 언어·주소 규칙(locales.ts), 사전(dictionaries/),
                             # I18nProvider·useI18n, useSitePath, 자동 이동 스크립트
  lib/                      # 여러 기능이 공유하는 프레임워크 비의존 로직
    supabase/                # Supabase 클라이언트 (빌드 타임 전용 — 아래 "곡 데이터" 참고)
                             # fetch-all.ts fetchAllRows — 1000행(max_rows)을 넘을 수 있는
                             # 조회(세트리스트)를 .order + .range로 빈 페이지가 올 때까지
                             # 나눠 받는다(넘는 행은 오류 없이 잘린다)
    seo.ts                   # 사이트 전역 메타데이터 상수 (SITE_NAME, FEED_URL 등)와
                             # 하위 페이지용 공통값(pageAlternates, DEFAULT_OG_IMAGE,
                             # BASE_OPEN_GRAPH — openGraph·alternates는 얕은 병합이라
                             # 지정하는 페이지가 함께 넣는다)
                             # 제목 템플릿(title.template)은 바로 아래 세그먼트까지만
                             # 닿아, 문자열 title을 가진 레이아웃(zutopia, [category])은
                             # 템플릿을 다시 건다 — 안 그러면 하위 페이지에 사이트명이 빠짐
                             # 루트 openGraph엔 url을 넣지 않는다(물려받은 페이지 공유가
                             # 첫 화면 주소로 묶임) — 주소가 필요한 페이지가 직접 넣는다
    structured-data.ts       # JSON-LD. <script>에는 serializeJsonLd로 넣는다("<" 이스케이프)
    use-install-prompt.ts    # PWA beforeinstallprompt/appinstalled 공용 훅
                             # (아래 "PWA 설치 프롬프트" 참고)
    use-mounted.ts           # 하이드레이션 이후인지 — 브라우저 저장값 자리를 그 전엔
                             # invisible로 잡아 두는 데 씀
    use-scroll-edges.ts      # 스크롤바를 숨긴 가로 탭·칩 줄에서 양쪽에 가려진 내용이
                             # 있는지 — 투어 상세 모바일 공연 일정 탭(TourDateNav
                             # StripEdge: 가려진 쪽 끝에 배경색 그라데이션 + 꺾쇠,
                             # 누르면 폭의 80% 넘김. 배경이 사진이라 mask로 지우기만
                             # 하면 화면 끝이 원래 흐린 것처럼 보여 색으로 덮는다)
  fonts/                    # 로컬 폰트 원본 (LINE Seed KR, 851MkPOP) — 직접 로드하지 않음
    subset/                 # 실제로 로드되는 서브셋. dev·build 시작 때 자동 생성되며
                             # git에는 올리지 않음
```

`src/` 밖에는 빌드 보조 스크립트를 두는 `scripts/`가 있습니다
(`subset-fonts.mjs` — 폰트 서브셋 생성).

## Import

- 파일을 import할 때는 상대 경로(`../`, `./`)를 최대한 배제하고 `@/*`
  alias(`tsconfig.json`의 `@/* -> src/*`)를 씁니다 — 예: `../labels` 대신
  `@/features/zutopia/song-db/labels`. 같은 폴더 안의 형제 파일끼리도
  (`./SongDbDrawer` 같은) 예외 없이 적용합니다. 파일을 옮겨도 다른 파일의
  import 경로가 안 깨지고, 어디서 가져오는지 절대 경로로 한눈에 보입니다.

## 컴포넌트 구조

- 컴포넌트 파일은 위에서부터 다음 순서로 배치합니다.
  1. 타입/상수/유틸 함수
  2. 최상위로 export되는 메인 컴포넌트
  3. 그 메인 컴포넌트 안에서만 쓰이거나 작은 단위로 export되는 하위 서브
     컴포넌트

  `function`/`const` 선언은 호이스팅되어 실제 렌더 시점엔 이미 초기화가
  끝나 있으므로 순서를 바꿔도 동작에는 영향이 없습니다.

- 주석은 WHY(비직관적인 이유·제약·트레이드오프)만 남기고 최대한 간결하게
  씁니다 — 배경 설명을 줄이고 핵심만 남깁니다.

## 곡 데이터

`guide` 기능(가이드 가사/응원법)과 `zutopia` 기능(곡/앨범 DB)은 서로 다른
데이터 소스를 씁니다 — 섞어서 참조하지 마세요.

### guide: 정적 파일 (가이드 콘텐츠)

- 곡 하나당 파일 하나 (`src/features/guide/data/songs/<번호>_<song-id>.ts`),
  `Song` 객체를 default export. 파일명 앞의 두 자리 번호는 목록에 표시되는
  순서(셋리스트 순서)를 나타내며, `Song.id` 값 자체에는 포함하지 않습니다
  (예: 파일 `01_byoushinwo-kamu.ts` → `id: "byoushinwo-kamu"`).
- `src/features/guide/data/songs/index.ts`가 모든 곡을 모아 `songList` 배열과
  `getSong(id)`를 제공.
- 새 곡 추가 시: 다음 번호로 파일 하나 만들고 `index.ts`에 import + `songList`
  배열 항목 추가.
- 곡 제목 폰트(851MkPOP)는 제목에 쓰인 글자만 담은 서브셋인데, dev·build가
  시작할 때 자동으로 다시 만들어지므로 곡을 추가해도 따로 할 일은 없습니다.
  개발 서버를 켠 채 추가했다면 `pnpm fonts:subset`을 실행해야(재시작 불필요) 새
  제목의 한자가 제 폰트로 보입니다. 제목을 `jp: "…"` 문자열이 아닌 형태로 적어
  글자가 빠지면 `pnpm build`가 끝에서 에러로 알려 줍니다(`docs/RULES.md`의 폰트
  서브셋 항목).
- 스윙 동작 예시 애니메이션이 있는 곡은 `public/assets/guide/<song-id>.webp`를
  두고(원본 크기 그대로 표시, GIF는 용량이 커서 애니메이션 WebP로 변환해서 넣음) `Song.swingGif`에 경로를 적습니다. 응원 가이드(/guide)에서만 표시되며
  (`SwingGuideGif.tsx`) 현재 가사 줄에 `swingGif: true`(`LyricLine` 플래그)가 있을
  때만 뜹니다(구간이 끝나도 0.5초 더 남았다가 사라짐) — 모바일은 화면 우측 중앙에
  고정, tablet 이상은 영상 아래 응원 표시 안내·곡 설명 오른쪽의 "동작 예시" 칸
  (`SwingGuideGifSlot`, 자리는 늘 있고 GIF가 없는 곡은 칸 전체를 비활성처럼 — 점선
  테두리·옅은 면에 빗금 무늬와 이미지 없음 아이콘, "GIF 없음" — 해서 "재생 전"과 구분,
  슬램 가이드엔 칸 없음). 가사는 가리지 않습니다. GIF 경로는 음원 버전에서도 정식(live) 데이터의 값을 씁니다.
  `swingGif: true` 줄이 연달아 붙은 구간에 들어갈 때마다 애니메이션을 첫 프레임부터
  다시 재생합니다(노래 박자와 맞추기 위함).
  `swingGif`에 경로를 배열로 여러 개 적으면 하나가 한 바퀴 끝날 때마다 다음 것으로
  번갈아 재생합니다(한 바퀴 길이는 애니메이션 WebP의 프레임 시간을 읽어서 계산하므로
  WebP로 넣어야 함. 예: 해마성장통). 화면엔 작게(보통 100~120px) 뜨므로 원본을
  그대로 넣지 말고 표시 크기의 2배 정도로 줄이고, 프레임이 많으면 솎아 냅니다.
  원본 비율이 정사각형이 아니면 `Song.swingGifSize`(px)를 지정해 파일은 그대로 두고
  화면에서만 그 크기 정사각형에 맞춰 가운데 부분만 보이게 할 수 있습니다
  (예: 400x200 → `swingGifSize: 100`이면 가운데 200x200이 100x100으로 표시).
  자르지 않고 원본 비율 그대로 보이려면 `swingGifSize` 대신 `Song.swingGifWidth`(모바일
  표시 폭, px)를 적습니다 — 태블릿 이상 "동작 예시" 칸은 칸 폭에 맞추고 높이가 비율을
  따릅니다(예: 타이다다 16:9, `swingGifWidth: 200`).
- `data/not-yet/`은 아직 가이드가 준비되지 않은 곡, `data/origin/`은 수정 전
  원본 가사/정보 백업 — 둘 다 `songList`에는 포함되지 않습니다.

### zutopia: Supabase DB (곡/앨범/공연 데이터베이스)

- `/zutopia/songs`, `/zutopia/albums`에서 보여주는 곡·앨범 목록과 `/zutopia/lives`의
  지난 공연·세트리스트 목록은 정적 파일이 아니라 Supabase(`songs`/`albums`/
  `lives`/`setlists` 테이블)에서 빌드 타임에 가져옵니다
  (`song-db/data.ts`, `lives/data.ts` → `createBuildTimeSupabaseClient()`).
- 이 클라이언트는 서버 컴포넌트 최상위(`page.tsx`)에서만 호출해야 합니다 —
  `output: "export"`(정적 export) 빌드라 런타임 서버가 없고, 클라이언트
  컴포넌트로 전달할 수 없습니다. 자세한 제약은
  `docs/RULES.md`의 관련 항목을 참고하세요.
- 공연을 하루하루의 "공연 단위"로 나눈 데이터(`live-history/`)는 디스코그래피
  마지막 라이브·참전 기록·활동 연혁이 같이 씁니다. 공연 단위 ID는
  `${lives.id}:${YYYY-MM-DD}`이고 사용자 체크 내역의 저장 키라, 나누는 규칙을
  바꾸면 저장된 체크가 어긋납니다(`live-history/units.ts` 주석 참고).

### 별명(aliases)과 통합 검색

- `songs`·`albums`·`tours`·`lives`에 `aliases text[]`(기본 `'{}'`)가 있습니다
  (`supabase/migrations/20261106000000_add_aliases.sql`). 통합 검색(`search/search.ts`)이 제목과
  똑같이 찾습니다 — 띄어쓰기를 뺀 검색어가 들어 있거나, 띄어 친 단어가 각각 들어 있으면 걸립니다
  ("니와 투 니라"는 "니와"·"투"·"니라"·"니라 니와"로 찾힘). 투어는 소속 공연일의 별명도 합칩니다.
- 검색 인덱스는 빌드 때 만들어지므로 별명을 고치면 다시 빌드·배포해야 반영됩니다(`.next/cache/fetch-cache`
  캐시 주의).
- 공연·투어 검색용 조회는 컬럼이 없는 DB에서도 깨지지 않게 `select("*")` + `aliasesOf()`로 읽습니다.

### 사이트맵 lastmod(updated_at)

- 사이트맵 lastmod는 실제로 바뀐 날짜를 아는 주소에만 넣습니다(빌드 시각은 넣지 않음 —
  배포마다 전부 바뀐 것처럼 보이면 검색 엔진이 lastmod 전체를 믿지 않음). 곡 페이지는 곡
  파일의 마지막 git 커밋(음원 버전 `data/origin/` 파일만 고친 건 반영 안 됨), `/guide`·`/slam`은
  그 최댓값, 그 밖의 고정 페이지는 없음. `/zutopia/attendance`는 사이트맵에서 뺍니다(기록이
  localStorage에만 있어 정적 HTML이 거의 빔).
- 즛토피아 항목은 DB `updated_at`입니다(`ZutopiaCategory.getLastModified` → lives는
  `getLiveLastModified`, 계산은 `lives/last-modified.ts`). 투어는 투어 행과 소속 공연일 행 중
  가장 늦은 값, 카테고리 목록 페이지는 취소 공연까지 포함한 전체 최댓값.
- `lives`·`tours`·`setlists`의 `updated_at`은 트리거가 실제로 값이 바뀐 UPDATE에서만 올립니다.
  세트리스트를 넣거나 고치거나 지우면 그 공연·투어도, 투어 공연일을 고치거나 지우거나 옮기면
  그 투어도 올립니다(`supabase/migrations/20261118000000_touch_updated_at.sql`,
  `20261118010000_refine_updated_at_triggers.sql`). 트리거 전 행은 `updated_at`이 `created_at`과
  같습니다.
- 반영 못 하는 변경: `songs` 행(세트리스트에 보이는 곡 제목), 화면 코드만 바꾼 경우, 행 삭제
  (목록 페이지), tour_id 없이 slug로만 묶인 공연일의 삭제·이동.
- `updated_at`을 직접 넣어도 트리거가 `now()`로 덮어씁니다 — 과거 시각으로 고치려면
  `alter table ... disable trigger set_updated_at` → 수정 → `enable`.
- `setlists_track_unique`는 `UNIQUE NULLS NOT DISTINCT`입니다 — 행마다 `tour_id`·`live_id` 중 하나가
  늘 NULL이라 기본 UNIQUE로는 같은 곡 줄 중복을 못 막습니다
  (`20261118030000_setlists_track_unique_nulls_not_distinct.sql`).
- 이미지 주소 칸(`lives.poster_image_url`·`icon_image_url`, `tours.poster_image_url`)은 없으면 NULL —
  빈 문자열은 check 제약이 막습니다(`20261118020000_image_url_not_empty.sql`). 빈 문자열은 코드의 대체
  순서(포스터 → 아이콘 → 기본 이미지)를 건너뛰게 만듭니다.
- 트리거가 행 전체를 비교(`old.* is distinct from new.*`)하므로 이 세 테이블엔 `json`(등호 연산자가
  없는 타입) 대신 `jsonb`만 씁니다 — `json` 컬럼을 넣으면 그 테이블의 모든 UPDATE가 실패합니다.

### 날짜

- "YYYY-MM-DD" 날짜 계산(더하기·차이·요일)은 `src/lib/ymd.ts`만 씁니다(UTC 자정 기준, 시간대 무관).
- "오늘"은 한국 날짜 — 빌드 쪽 `koreaDate()`(`src/lib/korea-date.ts`), 브라우저 쪽
  `useKoreaToday()`(`src/lib/use-korea-today.ts`, 정적 HTML 단계에선 null).
- 참전 기록은 빌드 때 "예정"이던 공연일도 브라우저 날짜로 지났으면 체크 대상에 넣습니다
  (`attendance/arrived-units.ts`).

### 참전 기록: 브라우저 저장

- 체크 내역은 `localStorage`의 `ztmy-sounds:live-attendance` 한 키에
  `{ version: 1, attended: string[], updatedAt }` JSON으로 둡니다
  (`attendance/storage.ts`). 백업 파일도 같은 형식입니다. 형식을 바꾸면
  `version`을 올리고 이전 버전을 읽는 코드를 남기세요.
- 공유 코드(`attendance/share-code.ts`)는 `ZT1` + base64url, 공연(lives 행)마다 id 앞 4바이트 + 날짜 비트 1바이트입니다(8일 넘는 공연은 같은 id 블록을 이어 붙여 9~16일째…를 담음 — 나온 순서가 몇째 8일 묶음). 공연 순번이 아니라 id로 가리켜서 공연이 추가돼도 퍼진 코드가 깨지지 않습니다. 형식을 바꾸면 `ZT2`처럼 접두사를 올리고 `ZT1` 읽기는 남기세요.
- 이미지 닉네임은 `ztmy-sounds:attendance-nickname` 키에 따로 저장합니다. 이미지 형식은 저장하지 않고
  ② 형식 고르기에서 매번 고릅니다.
- 읽기는 `useAttendedUnits`(`useSyncExternalStore`)로만 — 정적 HTML 단계에선
  `ready`가 false라 체크 상태를 그리지 않습니다.

### 참전 기록: 화면 나누기

- 한 페이지(`/zutopia/attendance`) 안에서 화면을 주소 해시로 나눕니다(`attendance/screen.ts`,
  훅 `useAttendanceScreen`). 첫 화면은 카드 하나에 숫자 요약(참전 횟수·성불률) + "참전 이력 관리"·"참전
  이력 보기" 메뉴(이름 + 한 줄 설명) + 백업 안내를 모읍니다. 나머지 화면은 막대 없이 위에 경로 줄 한 줄
  (`screenTrail` — "참전 기록 › 참전 이력 보기 › 이미지 만들기 › 영수증", 앞 단계는 누르면 그 화면, 마지막이
  화면 제목)과 그 화면의 주 동작 버튼 하나(보기: 이미지 만들기, 관리: 공연 체크)만 둡니다. 보기 화면은 그 왼쪽에 배경 없는 밑줄 글자 "관리"(관리 화면으로)를 함께 둡니다. 화면마다 같은 막대·
  안내 줄이 쌓이면 지금 어느 화면인지 흐려지고 본문이 밀려서. 앱 안 브라우저 경고·불러오기 되돌리기 줄은
  어느 화면에서나 보입니다.

  | 화면          | 해시                           | 내용                                                                                                                                                                                                               |
  | ------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | 첫 화면       | 없음                           | 요약·메뉴·백업 안내 카드(기록 0개면 카드 없이 빈 상태 안내 + 공연 체크)                                                                                                                                            |
  | 관리          | `#manage`                      | 공연 체크(경로 줄 오른쪽 → 옆 창), 백업·공유·불러오기(`SharePanel`), 체크가 바뀌면 "이미지 다시 만들기"                                                                                                            |
  | 보기          | `#view`                        | 이미지 만들기·"관리" 밑줄 링크(경로 줄 오른쪽) + 곡 목록(`AttendanceResult`)                                                                                                                                       |
  | ② 형식 고르기 | `#make`                        | `share/ImageChooser.tsx` — 정사각형·영수증 미리보기(실제 컴포넌트를 `transform: scale`로 축소, PNG 안 만듦)                                                                                                        |
  | ③ 완성        | `#make-square`·`#make-receipt` | `share/ImageResultScreen.tsx` — 정사각형은 들어오면 바로, 영수증은 언어·색(라이트·다크, `receipt/receipt-theme.ts`)·닉네임을 고른 뒤 "이미지 만들기"로 만들고(`makesOnEnter`) 저장·공유·복사, 바꾸면 "다시 만들기" |

- 완성 이미지 저장 버튼(`share/save-actions.ts`)은 휴대폰에선 저장되는 곳으로 부른다 — "이미지 저장"(공유 시트 → "이미지
  저장"으로 사진 앱, 주 버튼)·"파일 저장"(내려받기 — iOS는 파일 앱의 다운로드 폴더로 간다. 웹은 사진 앱에 바로 저장할 수
  없다). PC는 "저장"(내려받기) + "복사"(안 되면 "공유").
- 화면 이동은 `pushState`(뒤로 가기로 돌아옴), 정정·코드 지우기는 `replaceState`. 갈 수 없는 화면은
  `resolveScreen`이 고칩니다(기록 0개면 보기·이미지 화면 → 첫 화면, 들은 곡 0곡이면 정사각형 → ②).
  저장값·오늘 날짜를 읽기 전엔 고치지 않습니다(새로고침한 `#view`가 튕기지 않게).
- 처음 온 사람(체크 0개, 공유 링크 아님)은 체크 창이 열린 채로 시작하고, 창 아래 "완료"를 누르면 ②로
  갑니다(이때만 ②에 "홈페이지에서 보기"). 다른 때의 "완료"는 창만 닫습니다.
- 공유 링크 `#code=…`는 관리 화면으로 읽고, 받은 기록 확인을 끝낼 때까지 주소에 코드를 남깁니다
  (`#manage&code=…` — 앱 안 브라우저의 "다른 브라우저로 열기"가 주소를 그대로 넘기므로). 확인을 끝내면
  `#manage`.

### 참전 기록: 영수증 이미지

- 이미지(③ 완성 화면, 찍기는 `share/capture.ts`)는 정사각형(`ShareImage`)과 영수증(`share/receipt/ReceiptImage.tsx`)
  두 형식입니다. 영수증은 폭 600(저장 1200px), 높이는 내용만큼 — 캡처 높이를 그려진 노드의
  `offsetHeight`로 재므로 영수증 안에 고정 높이·`overflow: hidden`·`nowrap`을 쓰지 마세요.
- 내용은 순수 함수 `buildReceipt`(`share/receipt/receipt-data.ts`)가 언어(EN/한국어/日本語)별 문자열까지
  정합니다. 품목은 투어 공연일은 `tourId`, 투어 밖 공연은 `liveId`로 묶고 처음 간 날 오래된 것 먼저.
  ONE-MAN은 `type === "CONCERT"`, 나머지(FESTIVAL·EVENT)는 FES / EVENT. 지역 수는 region 원문
  (`LiveUnit.regionOriginal`, 괄호 없는 한글 값이면 `city`) 기준. SONGS HEARD는 누적 횟수,
  PAID는 서로 다른 곡 수(라이브에서 안 부른 협업곡 제외). NO.는 공유 코드 해시 6자리.
- 만들 수 있는 조건은 `canMakeImage`(`share/image-format.ts`): 정사각형은 들은 곡이 있어야 하고, 영수증은
  체크한 공연만 있으면 된다(세트리스트가 아직 없는 공연 직후에도).
- 지역 영어 표기는 `share/receipt/receipt-regions.ts` — 표에 없는 새 region 값은 원문 그대로
  나오니 공연을 추가하면 여기에도 더하세요. 항목 이름은 `receipt-labels.ts`.
- 글꼴: PixelMplus12(`ReceiptPixel`)와 Galmuri11(`ReceiptHangul`, 한글 범위만)을 unicode-range
  조각 woff2로 나눠 `src/fonts/receipt/`에 둡니다(git에 올림, 빌드 때 다시 만들지 않음). 원본
  (`src/fonts/PixelMplus12-Regular.ttf`·`Galmuri11.woff2`, 라이선스는 `src/fonts/licenses/`)이
  바뀌면 `node scripts/receipt-fonts.mjs`. CSS는 영수증 컴포넌트에서만 import해서 사이트 첫
  로딩에 실리지 않고, font-embed가 쓰인 글자의 조각만 이미지에 넣습니다.
- 즛토마요 문자 줄(①「ずっとまよなかでいいのに」·⑦「またらいぶでおあいしましょう」)은 공식 배포
  글꼴(ZTMY_MOJI, 상업 이용 금지)을 path로 바꾼 `share/receipt/ztmy-moji-paths.ts`로 그립니다.
  **글꼴 파일은 저장소·사이트에 넣지 않습니다**(`receipt-fonts.test.ts`가 확인). 문구를 바꾸면 PC에
  받은 글꼴로 `node scripts/ztmy-moji-paths.mjs <ZTMY_MOJI-R.otf 경로>`.
- 로고는 공식 로고를 보라(#6f2add) 한 색으로 바꾼 `public/assets/logo/zutomayo-logo-jp-purple.svg`.

### 다국어(일본어·영어)

- 한국어는 접두어 없는 지금 주소, 일본어·영어는 `/ja`·`/en`(`app/[lang]` — 값은 `ja`·`en`만, `dynamicParams = false`).
  두 루트 레이아웃(`(pages)/layout.tsx`, `[lang]/layout.tsx`)은 공통 셸 `app/site-shell.tsx`를 같이 쓰고 언어만 다르다
  (`<html lang>`, `I18nProvider`). 언어를 오가면 루트 레이아웃이 달라 전체 새로고침.
- 일본어·영어판이 있는 페이지는 `src/i18n/locales.ts`의 `LOCALIZED_PATHS`(정확한 경로 — 메인 `/`)와 `LOCALIZED_PREFIXES`
  (그 아래 전부 — `/zutopia`) 두 곳. 메뉴 링크는 `localizedHref`를 거쳐 그 언어판이 있는 곳만 그 언어로, 나머지(가이드·슬램·
  공연 정보·출처)는 한국어 페이지로 간다. 셸(머리·메뉴·바닥글)의 경로 비교는 `useSitePath()`·`stripLangPrefix`(접두어를 뗀 경로)로
  — 메인 여부도 `"/"`와 바로 비교하지 않는다(`/ja`도 메인).
- **ZUTOPIA 아래 새 페이지는 언어판을 함께 만든다** — `/zutopia` 아래는 전부 언어판이 있다고 보고 링크를 `/ja/zutopia/…`로
  보내서, 한국어 페이지만 만들면 일본어·영어 화면의 링크가 없는 주소가 된다. `app/[lang]/zutopia/…`에 같은 컴포넌트를
  `lang`만 달리 둔다(JSON 경로도 `statsJsonPath(lang)`처럼 언어별).
- 문구는 `src/i18n/dictionaries/{ko,ja,en}.ts` — 한국어가 기준 타입(`Dictionary`), 일본어·영어는 같은 키를 다 채워야 타입 검사가
  통과한다(빈 값·한글은 `dictionaries.test.ts`가 잡음). 영역별 문구는 묶음 폴더 `dictionaries/<묶음>/{ko,ja,en}.ts`(`common`·
  `home`·`attendance`·`zutopia`·`songDb`·`lives`·`stats`·`timeline`·`quiz`·`pages`)로 나눠 세 사전에 끼운다. 숫자·이름이 끼는
  문구는 함수. 묶음마다 `index.ts`가 세 언어를 `<묶음>Dict`(예: `statsDict`, `Record<Lang, …>`)로 묶는다.
- 사전을 어디서 쓰느냐에 따라 가져오는 곳이 다르다 — 첫 로딩 JS에 3개 언어 × 모든 묶음이 실리지 않게:
  - 서버 페이지(`*Page.tsx`, `app/**`)만 전체 사전 `getDictionary(lang)`. `dictionaries/index.ts`는 `import "server-only"`라
    클라이언트 쪽에서 가져오면 빌드가 실패한다(테스트에선 vitest 별칭으로 빈 모듈).
  - 클라이언트 컴포넌트는 `useI18n({ stats: statsDict, zutopia: zutopiaDict })`처럼 쓰는 묶음만 넘긴다 — `t.common`은 늘 있고
    넘긴 묶음만 `t.stats`·`t.zutopia`로 생긴다. 묶음은 모듈 상수만 넘길 것(같은 조합이면 같은 `t`가 돌아와 effect 의존성에 넣어도 됨).
  - 순수 모듈·공용 컴포넌트는 `statsDict[lang]`처럼 묶음을 직접 가져온다. 순수 모듈은 한국어 문구 대신
    종류(예: `ImportSource`, `InAppBrowser`)를 돌려주거나, 계산 함수가 `lang = "ko"`(또는 사전 일부) 기본값 인자를 받아 한국어
    결과가 그대로 유지되게 한다. 날짜 꼴은 `src/i18n/format.ts`(`formatLongDate`·`formatMonthDayWithWeekday`·`formatPeriod` 등).
- 데이터 이름은 번역하지 않고 고른다: 곡 제목은 `setlistTitles(titles, lang)`(일본어 원제 / 영어 제목), 공연명 `unitTitle`(일본어
  원래 이름, 영어 `title_en`), 지역 `unitPlace`(일본어·영어는 원문 `regionOriginal`), 요일은 사전. DB에 원어가 없는 한글 값은
  코드의 대응표로: 나라·괄호 없는 도시·공연장은 `features/zutopia/place-names.ts`, 편곡자·MV 감독·협업 문구는
  `people-names.ts`(표에 없는 값은 원래 값 그대로 — 새 이름이 생기면 표에 더한다), 도도부현은 `stats/prefectures.ts`.
  메인의 다음 일정·투어 공연표는 데이터 파일에 일본어·영어 값을 같이 둔다(`data/event.ts`의 `i18n`·`eventText`,
  `data/tour-performances.ts`의 `venueOriginal`·`prefOriginal`(공식 투어 페이지 표기) — 날짜 문구는 날짜에서 만든다).
- 긴 자유 글(세트리스트 버전 메모 중 한국어 문장 등)은 한국어 그대로 둔다. 메인 공연 안내의 티켓 접수·굿즈 판매 일정은
  `/info`(한국어 페이지)의 한국어 안내라 일본어·영어 메인에선 빼고 공연 날짜·장소·시간표만 보여준다.
- 팬 용어: 성불 → `成仏` / `Heard live`, 성불 대기 → `成仏待ち` / `Not yet heard`(영수증 라벨과 맞춤).
- 자동 이동: 한국어 셸이 body 맨 앞에 넣는 인라인 스크립트(`lang-redirect-script.ts`, 그리기 전에 돌아 한국어가 번쩍이지 않음).
  번역된 페이지에서만, 언어 고르기로 기억한 값(localStorage `ztmy-sounds:lang`)이 우선이고 없으면 브라우저 언어 —
  목록에 한국어가 하나라도 있으면 한국어(영어 OS의 한국 팬), 없으면 일본어·영어 중 먼저 나온 것, 그 밖의 언어는 영어.
  검색 로봇은 옮기지 않는다. 쿼리·해시(`#code=` 등)는 넘긴다. 규칙을 바꾸면 `pickBrowserLang`과 스크립트를 같이.
- 언어 고르기(`LangSwitcher`)는 그 페이지의 다른 언어판이 있을 때만 보인다. 버튼은 어디서나 지구본 + 언어 코드(KO·JA·EN).
  하위 페이지 PC 헤더는 탭 줄 오른쪽 끝에 구분선으로 떼어, 모바일은 상단 바 메뉴(`MobileMenu`) 안에. 위쪽 메뉴가 없는 PC 메인은 푸터의 설치·공유
  버튼 옆(`variant="footer"`, 목록은 위로 펼침) — 화면이 낮아(`xlow`) 푸터가 숨으면 그때만 오른쪽 위에 띄운다.
- 참전 기록 이미지·공유 문구·공유 링크의 주소는 이미지 언어가 아니라 **페이지 언어**(`attendancePageUrl`) — 한국어 페이지에서
  만든 EN 영수증은 한국어 주소. 영수증 기본 언어는 일본어·영어 페이지면 그 언어, 한국어 페이지면 EN(`defaultReceiptLang`).
- 번역 범위(`features/home`·`features/zutopia`·`app/[lang]` 폴더 전체 + 셸·공용 컴포넌트 파일)에 한글 문구가 남으면
  `src/i18n/no-hangul-in-scope.test.ts`가 실패한다(주석은 빼고 봄). 한글이 있어야 하는 파일(한국어 영수증 라벨, 한글 → 원어
  대응표, 빌드 때만 나는 DB 오류 문구만 있는 `data.ts`)은 그 테스트의 예외 목록에 이유와 함께 — 화면용 글자가 남은 파일은 예외로
  덮지 않고 사전으로 옮긴다.
- 새 페이지를 번역할 때: `app/[lang]/…`에 페이지(본문은 한국어 페이지와 같은 컴포넌트를 `lang`만 달리) → `LOCALIZED_PATHS`·
  `LOCALIZED_PREFIXES`에 경로 → 문구를 사전으로 → 한글 검사 범위에 파일 추가 → `sitemap.ts`의 언어판 묶음 확인. 아직 한국어뿐인
  페이지: 응원 가이드·슬램 가이드·공연 정보·출처(곡 가사 페이지 포함).

### 활동 연혁: 위치 계산 · 확대 단계

- 일정 위치는 전부 `timeline/events.ts`의 `dateToOffset(날짜, 시작일, pxPerDay)` 하나로
  계산합니다.
- 가로 축(PC)은 확대 단계가 셋입니다(`timeline/zoom.ts`): **연**(해마다 요약 카드, 모든
  해가 화면 폭에 들어가게 `yearPxPerDay`), **월**(달마다 묶음 카드, 5px/일), **주**(일정
  하나하나, 12px/일 — `assignLanes`로 겹치는 카드를 다른 줄에). 묶기는
  `timeline/buckets.ts`(주는 월요일 시작). 단계를 바꿀 때 기준점 아래 날짜는
  `daysAt`/`scrollLeftFor`로 제자리에 둡니다.
- 가로 축은 화면에 남은 높이를 직접 재서 채웁니다(`HorizontalTimeline` — main의 보이는
  높이 − 위쪽 내용 − 페이지 아래 padding − 푸터). 페이지가 세로로 스크롤되면 이 계산이
  어긋난 것입니다.
- 세로 축(모바일)도 연·월·주 세 단계입니다(주 단계는 카드 사이 빈칸 0.6px/일, 최소 8px·최대
  160px). 처음 스크롤은 바깥 main의 scrollTop만 바꿉니다(scrollIntoView 금지 — body가 움직임).
- 예정 공연은 `getLiveHistory().upcoming`(집계에 안 들어감)으로 받아 연혁에만 "예정"으로 그립니다.
- 공연 **횟수**는 통계와 같은 기준입니다 — 공연일 하나당 1, 그 공연일 날짜의 해, 온라인·예정
  제외(`TimelineEvent.showDates` → `showsByYear`·`liveSummary`). 투어는 축 위에 시작일의
  일정 하나로 그리지만, 해를 넘기는 투어의 공연일은 해마다 나뉘어 세집니다. 곡·앨범과 공연
  "일정" 수(`countByYear`·`KindCounts`, 투어·페스티벌 하나 = 1)는 시작일의 해 기준입니다.
- 화면 높이 측정은 `PageScrollBody`의 `data-page-body`·`data-page-footer` 표시로 찾습니다.
- 앨범과 **같은 날** 발매로 들어간 수록곡은 앨범 일정 하나로 합칩니다. 곡 `release_date`가
  앨범과 하루라도 다르면 따로 그려지니, 데이터의 발매일을 맞춰 두세요.
- 빌드는 Supabase 조회 결과를 `.next/cache/fetch-cache`에 남깁니다. 데이터를 고쳤는데
  빌드 결과가 그대로면 이 폴더를 지우고 다시 빌드하세요. `pnpm pages:deploy`는 빌드 전에
  이 폴더를 지웁니다 — 오래된 캐시로 배포하면 새 공연이 목록·사이트맵에서 빠집니다.

## 가사 타이밍

- `LyricLine.time`은 `"mm:ss"` 또는 `"mm:ss.s"` 문자열(`Timestamp` 타입)입니다. 초 단위
  숫자가 아닙니다.
- 유튜브 재생 화면에 뜨는 시각을 그대로 옮겨 적으면 됩니다. 반 박자 정밀도가 필요하면
  소수점을 추가합니다 (예: `"1:05.5"`).

## 가사 필드

- `original` / `pronunciation` / `translation` — 특정 언어 종속 이름(jp/ko/tr 등) 대신
  일반화된 필드명을 씁니다.
- `pronunciation`은 문자열 또는 `{ text, tag }[]`(`LyricSegment[]`)로 구간별 응원
  타입(색상)을 지정할 수 있습니다. `cheer`는 그 줄 전체에 대한 응원 문구로, 문자열 또는
  단일 `{ text, tag }`를 받습니다.
- `tag`(`CallTag`)는 `"swing" | "clap" | "call" | "dance"` 중 하나입니다. 응원 설명
  없이 태그만 달려면 `cheer: { text: "", tag: "dance" }`처럼 `text`를 비웁니다
  (예: 곡 전체를 춤추며 즐기는 해마성장통).
- 가사 텍스트(`original`/`pronunciation`) 안에 `[swing]` `[clap]` `[call]` 토큰을 그대로
  적으면 해당 위치에 아이콘이 렌더링됩니다 (`src/lib/guide/icon-tokens.ts`).
- `accents`(선택, 예전 이름 `claps`)는 응원 강조 타이밍입니다. 박수 줄은 `pronunciation` 속 ✋의 타이밍입니다(✋는 따라 부르는 발음 줄에
  적고, 응원 단어처럼 `**…**`로 감싸면 형광펜도 함께 칠해집니다). **그 줄 `time`으로부터 몇 초
  뒤인지**를 숫자 배열로 적고, ✋를 앞에서부터 순서대로 하나씩 대응합니다
  (예: `time: "3:40.7"`, `accents: [1.4, 2.2, 2.4]` → 3:42.1, 3:42.9, 3:43.1).
  재생 중인 줄에서만 동작하며, 칠 차례가 아닌 ✋는 흐리게, 타이밍이 된 ✋는 튀어
  오르며 같은 ✋ 잔상이 커지며 사라지고, 그때마다 가사 줄 배경이 박수 색으로 울립니다
  (`ClapText.tsx`의 `pulseLine`, Web Animations API로 줄 요소에 직접 재생). 개수가 모자라면 남는 ✋는 그냥 표시됩니다.
  ✋ 사이 간격은 표기로 정합니다: 붙여 쓰면(`✋✋`) 간격 없음, 띄어쓰기는 0.4em,
  슬래시(`/`)는 1em(슬래시 문자는 화면에 안 보임). 예: `✋ ✋✋/✋ ✋✋`. 첫 ✋
  앞은 0.5em 더 띄웁니다.
  이 규칙은 `accents`가 없는 줄의 ✋에도 똑같이 적용됩니다.
  발음 줄에 ✋가 없고 응원 설명(`cheer.text`)에 ✋를 적었으면, `accents`는 응원 설명의 ✋에
  같은 방식으로 대응합니다(박자 표시·간격 표기 모두 발음 줄과 같음). 발음 줄에도 ✋가
  있으면 타이밍은 발음 줄이 쓰고 응원 설명의 ✋는 간격 표기만 따릅니다.
  ✋가 없는 응원 줄(흔들기·노래·댄스)에 `accents`를 적으면 발음 줄의 강조 단어(`**…**`)를
  앞에서부터 차례로 하나씩 대응합니다 — 아직 차례가 아닌 단어는 흐리게, 타이밍이 되면 켜지며
  살짝 튀어 오르고, 같은 순간 줄 왼쪽 아이콘이 그 응원 동작을 크게 한 번(흔들기는 좌우로
  번갈아 기울기, 댄스는 통통 튀기) 하고 줄 배경이 응원 색으로 번쩍입니다(`AccentPulse`,
  공용 로직은 `lib/accent-pulse.ts`). 예: `pronunciation: "**ye** **ye** **ye** **yey~**"`,
  `accents: [0.35, 0.7, 1.0, 1.3]`. 강조 단어보다 타이밍이 적으면 남는 단어는 평범하게
  보입니다.
  재생 위치는 250ms 간격 `currentTime`이 아니라 `usePlayer().getCurrentTime()`을 매
  프레임 읽고 그 사이를 추정해 맞춥니다.

## Tailwind

- 글자 크기: 읽거나 누르는 글자(버튼, 칩, 라벨, 설명, 배지)는 `text-sm`(14px)부터.
  `text-xs`(12px)는 개수·시각 같은 보조 정보에만, `text-[10px]`은 쓰지 않습니다.
  예외: 푸터의 건의·출처 버튼은 푸터를 컴팩트하게 유지하려고 `text-xs`를 씁니다.
- 모서리는 각지게, `globals.css` `@theme`의 반지름 토큰만 씁니다(`rounded-lg`·`rounded-md`·
  `rounded-xl`·임의 값은 새로 쓰지 않음):
  - `rounded-card`(0): 카드·패널·옆 패널/시트·목록 상자·포스터·썸네일 같은 그림
  - `rounded-control`(2px): 버튼·칩·고르기 상자·목록의 고르는 줄·툴팁 같은 누르거나 떠 있는 작은 요소
  - `rounded-tag`(0): 태그·도장
  - `rounded-full`: 원 모양(점·스크롤바·동그란 아이콘 버튼·켜고 끄는 스위치·타임라인의 곡 표시)에만 —
    알약 모양 배지·버튼·진행 막대엔 쓰지 않음(배지는 `rounded-tag`, 버튼은 `rounded-control`, 막대는 `rounded-tag`)
  - 어느 칸인지 헷갈리면: 들어 있는 상자(카드·패널·팝오버·드롭다운·스크롤 영역·그림·영상)는 card,
    눌러서 반응하는 것(버튼·입력창·hover 면이 생기는 줄·포커스 링만 있는 글자 링크·스크롤바 손잡이)은
    control, 읽기만 하는 작은 표시(배지·키보드 단축키 표시·형광펜·막대·타임라인 표시)는 tag
  - 예외: 설치 배너의 앱 아이콘은 홈 화면 아이콘 모양을 따라 `rounded-xl`
  - 토큰을 새로 만들면 `src/lib/utils.ts`의 tailwind-merge `radius`에도 이름을 등록합니다
    (안 하면 `cn`이 겹친 반지름을 지우지 못함).
- 카드는 배경 그림 위에서 글자를 읽히게 하는 면으로만, **구역마다 하나**:
  - 면은 `surface` 유틸리티(`globals.css` — 검정 55% + 흐림 + 그림자 + `rounded-card` 테두리).
    공연 상세의 `LIVE_SURFACE_CLASS`도 이것
  - 구역 제목은 카드 밖 `SectionHeader`, 카드 안 묶음은 여백·구분선(`border-t border-white/10`)으로
    나눕니다. 카드 안에 또 카드(테두리 상자)를 넣지 않습니다
  - 숫자 묶음은 숫자마다 카드 대신 카드 하나에 칸(세로 구분선)이나 구분선 목록으로
  - 반복되는 묶음(앨범·월·사람 등)에 묶음마다 카드를 씌우지 않습니다 — 묶음 제목 줄 + 구분선 줄로,
    꼭 필요하면 목록 전체에 카드 하나. 예외: 하나하나가 독립된 항목(통계의 기록 카드)은 개별 카드를 두되,
    카드 안에 빈 자리를 미리 잡지 않고(있는 것만) 강조 위계를 분명히
  - 목록은 줄마다 카드 대신 카드 하나 + 줄 구분선, 안내·각주는 면 없이 흐린 글자(+ `drop-shadow-legible-sm`),
    그림은 액자 카드 없이 그림 + 캡션
- 그림자도 `@theme` 토큰만 씁니다(`shadow-[...]` 임의 값은 새로 쓰지 않음):
  - `shadow-card`: 배경 그림 위에 뜬 카드·목록 상자, `shadow-float`: 팝오버·드롭다운처럼 더 떠 있는 창,
    `shadow-thumb`: 작은 그림(앨범 커버·공연 포스터 썸네일)
  - `drop-shadow-legible`: 배경 그림 위 큰 글자·아이콘·제목이 읽히게, `drop-shadow-legible-sm`: 작은 글자용
  - 예외(한 곳뿐이라 그대로): 옆 패널·드로어의 방향 있는 그림자(SidePanel·SongDbDrawer), 분홍 빛 효과
    (LyricLine·TicketSchedule·ZutopiaHubCard)
  - 새 그림자 토큰도 `src/lib/utils.ts`의 tailwind-merge(`shadow`·`drop-shadow`)에 등록합니다
- 디자인 방향은 모던·심플: 버튼은 각진 사각형(`rounded-control`), 상태는 단색
  면과 테두리로만 구분합니다. **알약 모양, 그라데이션 채움, 한쪽 면만 강조하는 막대
  (왼쪽 띠·밑줄 띠 등)는 쓰지 않습니다** — 선택 상태도 칸 전체의 면으로 표시합니다.
  예외: 홈 NEXT VISIT/NEXT STAGE의 날짜·장소 티켓 카드는 콘서트 티켓 모양을 살리려고
  위쪽 그라데이션 띠(내한/원정 색)를 유지합니다.
- 버튼은 성격에 따라 `src/components/button-styles.ts`의 공용 스타일을 씁니다
  (크기·위치는 호출부에서 `cn`으로 얹기):
  - 이동(뒤로가기·메인으로, 설치·공유, 푸터 건의·출처):
    `NAV_BUTTON_CLASS` — 어두운 면 + 2px 테두리
  - 필터(가이드 곡 목록, ZUTOPIA 곡·앨범·공연 정렬/필터 전부):
    `src/components/FilterChips.tsx`의 `FilterRow`(왼쪽 이름 + 칩들) +
    `FilterChip`을 씁니다. 칩 모양은 `FILTER_CHIP_CLASS`, 고른 칸은 `ACTIVE_FILTER_CHIP_CLASS` — 작은 칸 +
    1px 테두리, 고르면 마젠타로 옅게 칠함. 모바일은 칩이 넘치면 그 줄만 가로
    스크롤, `wrap`(SortFilterBar는 `compact`)이면 작은 칩 + 줄바꿈(공연 연도).
    켜고 끄는 옵션(마지막 라이브)도 체크박스 대신 같은 칩. 여러 값 중 하나를
    고르는 건 켜고 끄는 칩 대신 한 줄(SortFilterBar) — 곡 목록 "곡: 전체 ·
    발매곡 · 미공개곡"(개수 포함, 미공개곡이 있을 때만).
  - 헤더 탭(공연 정보 탭, 즛토피아 곡·앨범·공연): `HEADER_TAB_CLASS`, 고른 칸은
    `ACTIVE_HEADER_TAB_CLASS` — 면 없이 글자 색 + 마젠타 밑줄, 헤더 높이를 꽉 채움
  - 링크(다른 페이지·구역으로 이동하는 글자 버튼): `LINK_BUTTON_CLASS` — 투명 면 + 2px
    테두리, 필요하면 끝에 화살표 아이콘
  - 동작(모바일 설치 배너의 "추가"처럼 눌러서 실행): `ACTION_BUTTON_CLASS` — 사이트
    대표색(마젠타) 단색 면
  - 차분한 채움 버튼(참전 기록 페이지의 작업 버튼): `SOFT_BUTTON_CLASS` — 옅은 흰 면 +
    얇은 테두리, 주 동작은 `SOFT_PRIMARY_BUTTON_CLASS` — 마젠타를 옅게 섞은 면(원색 단색
    면 대신), 그와 나란히 놓이는 또 하나의 중요한 동작(공연 체크)은
    `SOFT_PURPLE_BUTTON_CLASS` — 보라를 옅게 섞은 면. 투명 면·원색 면이 어색한 작업
    창·현황 줄 버튼에 씁니다.
  - 닫기·헤더 뒤로가기 같은 테두리 없는 아이콘 버튼: `GHOST_ICON_BUTTON_CLASS`
  - 콘텐츠 옆에서 눈에 덜 띄어야 하는 글자 버튼(가이드 상세 영상 위 버튼 줄):
    `GHOST_BUTTON_CLASS` — 면·테두리 없이 흐린 글자, 마우스를 올리면 옅은 면
  - 목록의 한 줄(가이드 곡 목록·곡 목록 드로어): `LIST_ITEM_CLASS`, 고른 줄은
    `ACTIVE_LIST_ITEM_CLASS`(줄 전체를 옅게 칠함)
  - 포커스 표시는 `FOCUS_RING`을 씁니다(위 상수들에는 이미 들어 있음).

- 커스텀 브레이크포인트: `tablet`(50rem/800px) / `pc`(67.5rem/1080px) / `wide`(90rem/1440px), 그리고
  아주 좁은 화면용 `narrow`(21.25rem/340px — `max-narrow:`로만, 예: 340px 미만에서 세트리스트 커버 숨김).
  전부 min-width 기준이며 `src/app/globals.css`의 `@theme`에서 정의합니다. 뷰포트
  **높이**가 낮은 경우를 위한 커스텀 variant `short`(max-height: 880px) / `low`(800px) /
  `xlow`(700px)도 있습니다(겹치면 뒤에 선언된 쪽이 이기도록 이 순서로 선언).
  모바일 화면에 영향을 주지 않으려면 `tablet:xlow:`처럼 너비 variant와 함께 씁니다.
- 뒤가 비치면 안 되는 불투명 면은 `bg-raised`(배경 + 흰빛 7%) / `bg-raised-strong`(9%) /
  `bg-raised-sun` / `bg-raised-purple` 토큰(`globals.css`) — `bg-[color-mix(...)]`를 새로 쓰지 않습니다.
- 사이트 전용 색상은 `ztmy-dark` / `ztmy-purple` / `ztmy-magenta` / `ztmy-pink` 토큰을
  씁니다 (`globals.css`에 정의). 하드코딩된 hex(`bg-[#8d3cd4]` 등)를 새로 추가하지
  마세요 — 이미 있는 값이라면 토큰이 없는지 먼저 확인합니다.
- `tablet:` / `pc:` / `wide:` 같은 반응형 variant는 베이스 클래스와 한 문자열에 섞지 않고,
  `clsx()`의 별도 인자(별도 줄)로 분리합니다. 조건부 분기가 없어도 반응형 클래스가
  섞이는 순간 `clsx()`를 도입합니다.

  ```tsx
  // Bad
  className="flex items-center gap-2 tablet:gap-4"

  // Good
  className={clsx(
    "flex items-center gap-2",
    "tablet:gap-4",
  )}
  ```

- `pnpm format` (Prettier + `prettier-plugin-tailwindcss`)이 클래스 순서를 자동
  정렬합니다. 커밋 전에 한 번 돌리는 걸 권장합니다.

## 정적 에셋

- 컴포넌트가 참조하는 정적 에셋은 `public/assets/<feature>/...` 경로 컨벤션을
  따릅니다 (예: `public/assets/notice/festival/*.webp`). `/assets` 접두사를
  빠뜨리면 404가 납니다.
- 배경 이미지는 `public/backgrounds/`, PWA/매니페스트 아이콘은 `public/icons/`,
  Open Graph 이미지는 `public/og/`에 둡니다. 폰트는 `public/`이 아니라 원본을
  `src/fonts/`에 두고, `scripts/subset-fonts.mjs`가 만든 `src/fonts/subset/`
  파일을 `next/font/local`로 로드합니다.

## 페이지 스크롤 레이아웃 + Footer

- 앱 셸(`body`)은 스크롤되지 않는 고정 레이아웃입니다(`docs/RULES.md` 참고).
  자기 `<main>`에서 직접 스크롤을 여는 페이지(`/info`, `/credits`,
  `/zutopia`)는 안쪽 레이아웃을 직접 짜지 말고 `src/components/PageScrollBody.tsx`를
  씁니다 — 콘텐츠가 짧으면 Footer가 화면 하단에 고정되고 길어지면 밀려나는
  동작을 한 곳에서 관리합니다.
- `PageScrollBody`는 내부적으로 `<Footer inline />`을 렌더링하지만, 이 스크롤 끝 푸터(모바일
  전용)는 출처 페이지(/credits)에서만 그립니다(`Footer.tsx`의 `INLINE_FOOTER_PATHS`). 그래서
  모바일 푸터는 메인(/, 루트 레이아웃 인스턴스)과 출처에만 있고, /info·/zutopia 상세 화면엔
  없습니다. 다른 페이지에도 붙이려면 그 목록에 경로를 더하세요. 가이드·슬램 화면엔 푸터가
  없습니다(목록·가사가 화면 높이를 다 씀).
- 푸터(`src/components/Footer.tsx`)는 배경 띠·경계선 없이 글자 그림자만 줍니다.
  - 태블릿 이상(메인 화면에서만 보임, 한 줄): 왼쪽에 운영자가 정한 저작권 문구 그대로
    (`lib/seo.ts`의 `COPYRIGHT_NOTICE`) + 공식 링크 아이콘, 오른쪽에 사이트 기능 버튼 묶음
    [설치][공유] | [건의][출처]. 설치(`InstallButton`)는 설치 가능할 때만 보입니다.
    화면 높이가 700px 이하면 홈 카드들과 겹쳐서 숨깁니다(`tablet:xlow:hidden`).
  - 모바일(두 줄): 공식 링크 아이콘 줄, 그 아래 줄인 문구("비공식 팬 페이지 · © ZUTOMAYO ·
    출처" — 출처는 글자 링크) +
    건의 버튼. 저작권 전문은 PC 출처 페이지(/credits) 본문 끝에도 있습니다(모바일 출처
    페이지는 끝 푸터의 줄인 문구만).
- 공유(`ShareButton`, `lib/use-share.ts`)는 지금 보고 있는 페이지 주소를 보냅니다.
  자리: PC 메인 푸터, 가이드·슬램 곡 상세의 PC 상단 막대(`GuideDetailToolbar`),
  모바일 상단 바 메뉴(`MobileMenu`, 모든 페이지).
- 모바일 상단 바 오른쪽은 메뉴 버튼 하나(`mobile/MobileMenu.tsx`) — 메인으로(메인에선 없음)·공유·언어 고르기(번역된 페이지에서만,
  목록은 `LangOptions`로 PC 드롭다운과 같이 씀)를 한 드롭다운에. 공유는 OS 공유창이 뜨면 메뉴를 닫고, 주소 복사면 메뉴를 연 채
  그 줄에 복사됐다고 보여준다.
- 공식 링크 아이콘(`data/social-links.ts`의 `OFFICIAL_ICON_LINKS` — zutomayocalendar.net
  푸터와 같은 유튜브, X 메인·스태프, 인스타그램 메인·스태프·mart, 아이콘도 같은
  이미지를 `public/assets/footer/`에 두고 그대로 씀)은 푸터에 있습니다
  (`components/OfficialLinks`) — PC는 저작권 문구 바로 옆(한 줄), 모바일은 저작권
  줄 위의 아이콘 줄. 계정 구분은 대체 텍스트·마우스 설명(title)의 계정 이름으로.
- 건의 폼(Tally) 주소는 `lib/feedback.ts`의 `getFeedbackUrl()`로 만듭니다. 곡 가사
  맨 끝의 "이 곡 싱크·가사 오류 제보"는 `title`(곡 한국어 제목)·`mode`(cheer/slam)를 넘기는데,
  Tally 폼에 같은 이름의 숨김 필드(Hidden fields)가 있어야 값이 채워집니다. 통계 기록 창(옆 창)의
  "세트리스트·기록 오류 제보"는 `title`에 기록 이름을 넣어 넘기며, 데이터가 다 채워져 있어도 늘 보입니다.

- 메인에서 들어올 때 내용이 서서히 나타나게 하려면 `src/components/EntranceFade.tsx`로
  감쌉니다(/info, /zutopia). /guide의 패널과 같은 훅(`src/lib/use-entrance-visible.ts`)을
  써서 배경이 어두워지는 타이밍과 맞습니다. 레이아웃에 두면 하위 페이지를 오갈 땐
  다시 재생되지 않고, `replayKey`(보통 경로)를 주면 그 값이 바뀔 때마다 다시 재생됩니다
  (/zutopia — 내용을 다시 마운트하지 않음). 움직임 줄이기 설정이면 바로 보입니다.

## PWA 설치 프롬프트

- `beforeinstallprompt`/`appinstalled` 구독 로직은 `src/lib/use-install-prompt.ts`의
  `useInstallPrompt()` 하나로 관리합니다. PC 푸터 설치 버튼(`InstallButton`)과
  모바일 배너(`InstallPromptBanner`)는 UI만 다르고 이 배관은 공유합니다 —
  새로 설치 유도 UI를 추가해도 이 이벤트 구독을 다시 만들지 말고 훅을
  재사용하세요.
- iOS Safari는 `beforeinstallprompt` 자체를 지원하지 않아 프로그래밍적으로
  설치를 띄울 방법이 없습니다 — iOS에서는 "공유 버튼 → 홈 화면에 추가"
  안내 텍스트로 대체해야 합니다(`isIos()` 판별 필요, iPadOS 13+는 데스크톱
  Safari와 동일한 UA를 보내 `navigator.platform === "MacIntel" &&
navigator.maxTouchPoints > 1` 조합으로만 구분 가능 — `navigator.platform`이
  타입 정의상 deprecated로 뜨지만 이 용도엔 대안이 없어 의도된 사용입니다).

## 브라우저 API 기반 초기 상태

- `Date.now()`, `navigator.*`, `localStorage` 등 클라이언트에서만 확정되는
  값을 `useState`의 초기값으로 직접 계산하면 안 됩니다 — 이 사이트는
  `output: "export"`라 HTML이 빌드 시점에 고정되는데, 빌드 이후 그 값이
  달라진 채로 하이드레이션하면 서버(빌드 시점) 렌더와 클라이언트 렌더가
  달라져 hydration mismatch가 납니다. 항상 시간/환경과 무관한 고정값으로
  초기화하고, `useEffect` 안에서 한 번 보정하세요(예:
  `page.tsx`의 `getInitialTabletOpenAccent`, `InstallPromptBanner`의
  iOS/dismissed 판별). 여러 곳이 같이 읽는 값은 `useSyncExternalStore`
  (서버 스냅샷 = 고정값)로 읽으면 effect 없이 해결됩니다(예: `useAttendedUnits`,
  `SongListView`의 `useToday`).
- 이 패턴은 `react-hooks/set-state-in-effect` 린트 규칙과 충돌합니다(effect
  본문에서 직접 `setState`를 부르지 말라는 규칙) — 위 사유로 불가피한
  경우, 이유를 적은 `// eslint-disable-next-line react-hooks/set-state-in-effect --
...` 주석과 함께 예외 처리하세요.

## Git / 커밋

- Conventional Commits 접두사를 사용합니다 (`feat:`, `fix:`, `chore:`, `docs:`,
  `refactor:`, `style:` 등). 곡 가사/응원법 데이터만 바꾸는 커밋은 `song:` 접두사를
  씁니다.
- 관심사 단위로 잘게 나눠서 커밋합니다 (파일/기능 하나당 커밋 하나를 지향).
