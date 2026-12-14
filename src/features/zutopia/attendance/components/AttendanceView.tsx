"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  FOCUS_RING,
  SOFT_BUTTON_CLASS,
  SOFT_PRIMARY_BUTTON_CLASS,
  SOFT_PURPLE_BUTTON_CLASS,
} from "@/components/button-styles";
import { SidePanel } from "@/components/SidePanel";
import { ZUTOPIA_SURFACE_CLASS } from "@/features/zutopia/surface";
import type { LiveUnit } from "@/features/zutopia/live-history/types";
import { useKoreaToday } from "@/lib/use-korea-today";
import { openExternalUrl } from "@/lib/in-app-browser";
import { useInAppBrowser } from "@/lib/use-in-app-browser";
import { withArrivedUnits } from "@/features/zutopia/attendance/arrived-units";
import { useAttendedUnits } from "@/features/zutopia/attendance/useAttendedUnits";
import {
  summarizeAttendance,
  type AttendanceSong,
} from "@/features/zutopia/attendance/summarize";
import {
  decodeAttendance,
  extractCode,
} from "@/features/zutopia/attendance/share-code";
import { AttendPicker } from "./AttendPicker";
import { AttendanceResult } from "./AttendanceResult";
import { type PendingImport } from "./SharePanel";
import { ManageScreen } from "./ManageScreen";
import { useAttendanceScreen } from "@/features/zutopia/attendance/useAttendanceScreen";
import { useI18n } from "@/i18n/I18nProvider";
import { attendanceDict } from "@/i18n/dictionaries/attendance";
import { screenTrail } from "@/features/zutopia/attendance/screen";

// 이미지 화면(html-to-image·QR·이미지 배치·영수증 글꼴)은 그 화면에 갈 때 불러온다.
const ImageChooser = dynamic(
  () =>
    import("@/features/zutopia/attendance/share/ImageChooser").then(
      (module) => module.ImageChooser,
    ),
  { ssr: false },
);
const ImageResultScreen = dynamic(
  () =>
    import("@/features/zutopia/attendance/share/ImageResultScreen").then(
      (module) => module.ImageResultScreen,
    ),
  { ssr: false },
);

function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>) {
  return a.size === b.size && [...a].every((id) => b.has(id));
}

/** 첫 화면의 메뉴 버튼 — 이름 + 무엇을 하는 곳인지 한 줄. */
function MenuButton({
  title,
  note,
  disabled,
  onClick,
}: {
  title: string;
  note: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        SOFT_BUTTON_CLASS,
        "justify-between gap-3 px-4 py-3 text-left whitespace-normal",
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-semibold text-white">{title}</span>
        <span className="text-sm font-normal text-white/60">{note}</span>
      </span>
      <span aria-hidden className="text-lg text-white/60">
        →
      </span>
    </button>
  );
}

/**
 * 라이브 참전 기록 — 화면을 주소 해시로 나눈다(screen.ts). 첫 화면은 카드 하나에
 * 숫자 요약 + "참전 이력 관리" / "참전 이력 보기" 메뉴 + 백업 안내를 모으고, 나머지
 * 화면은 위에 경로 줄(참전 기록 › … › 지금 화면)과 그 화면의 주 동작 버튼 하나만 둔다:
 * 관리(공연 체크·백업·불러오기) / 보기(이미지 만들기 + 곡 목록) / ② 형식 고르기
 * (미리보기) / ③ 완성 이미지. 처음 온 사람(체크 0개)은 체크 창이 열린
 * 채로 시작하고, "완료"를 누르면 ②로 이어진다. 공연 체크는 옆 창(모바일은 아래 시트).
 * 체크 내역은 브라우저에만 저장된다(useAttendedUnits).
 */
export function AttendanceView({
  units: pastUnits,
  upcoming,
  songs,
  liveCounts,
  firstUnitIds,
}: {
  liveCounts: Readonly<Record<string, number>>;
  /** 원곡 id → 라이브에서 처음 불린 공연일 id(영수증 FIRST PLAYED LIVE) */
  firstUnitIds: Readonly<Record<string, string>>;
  units: LiveUnit[];
  /** 빌드 때 예정이던 공연일 — 브라우저 날짜로 지났으면 체크 대상에 넣는다. */
  upcoming: LiveUnit[];
  songs: AttendanceSong[];
}) {
  const { t } = useI18n({ attendance: attendanceDict });
  const text = t.attendance;
  const today = useKoreaToday();
  const units = useMemo(
    () => withArrivedUnits(pastUnits, upcoming, today),
    [pastUnits, upcoming, today],
  );
  const [incoming, setIncoming] = useState<PendingImport | null>(null);
  // null = 사용자가 아직 안 건드림 → 체크가 없으면 열린 채로 시작
  const [pickerChoice, setPickerChoice] = useState<boolean | null>(null);
  const { ready, attended, toggle, replaceAll } = useAttendedUnits();
  // 묶음(투어·여러 날 공연) 전체 체크/해제
  const setMany = (ids: string[], checked: boolean) => {
    if (pickerChoice === null) setPickerChoice(true);
    setUndo(null);
    const next = new Set(attended);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    replaceAll([...next]);
  };
  const summary = useMemo(
    () => summarizeAttendance(units, attended, songs),
    [units, attended, songs],
  );
  const pickerOpen = pickerChoice ?? (ready && attended.size === 0);
  // 닫기(X·바깥·Esc)로 닫으면 처음 흐름도 끝 — 다음에 연 창의 "완료"는 창만 닫는다.
  // 처음 온 사람인지(체크 0개, 공유 링크 아님) — 아래 effect가 저장값을 읽은 뒤 정한다.
  const firstVisitRef = useRef<boolean | null>(null);
  const closePicker = useCallback(() => {
    setPickerChoice(false);
    firstVisitRef.current = false;
  }, []);
  // 불러오기 직후 "되돌리기" — 창을 닫아도 남도록 페이지에 둔다(다음 체크 전까지).
  const [undo, setUndo] = useState<{ previous: string[]; text: string } | null>(
    null,
  );
  const inApp = useInAppBrowser();
  const { screen, code, go, replace } = useAttendanceScreen({
    // 오늘 날짜가 정해지기 전엔 빌드 뒤 지난 공연일이 목록에 없어 체크 수가 모자랄 수 있다.
    ready: ready && today !== null,
    attendedCount: summary.attendedCount,
    heardCount: summary.heard.length,
  });
  // 받은 기록 확인을 끝냈으면(불러오기·취소) 주소의 코드도 그때 지운다 — 미리 지우면
  // 앱 안 브라우저에서 "다른 브라우저로 열기"를 눌렀을 때 코드가 사라진다. 관리 화면은
  // 그대로 둔다(#manage&code=… → #manage).
  const finishIncoming = useCallback(() => {
    setIncoming(null);
    if (/[?&]code=/.test(window.location.search))
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.hash,
      );
    if (/[#&]code=/.test(window.location.hash)) replace("manage");
  }, [replace]);
  // 처음 온 사람인지(체크 0개, 공유 링크 아님) — "완료"를 누르면 ② 형식 고르기로
  // 이어 주고, 거기서만 "홈페이지에서 보기"를 보인다. 저장값을 읽은 뒤 한 번 정한다.
  const [firstFlow, setFirstFlow] = useState(false);
  useEffect(() => {
    if (!ready || firstVisitRef.current !== null) return;
    firstVisitRef.current =
      attended.size === 0 && !/code=/.test(window.location.href);
  }, [ready, attended]);
  const finishPicker = () => {
    setPickerChoice(false);
    if (firstVisitRef.current) {
      firstVisitRef.current = false;
      setFirstFlow(true);
      go("make");
    }
  };
  // 관리 화면에 들어온 뒤로 체크가 바뀌었는지 — 들어올 때의 체크를 기억해 둔다
  // (렌더 중에 맞추는 상태 — effect를 거치지 않고 같은 렌더에서 바로 반영).
  const [manageBase, setManageBase] = useState<ReadonlySet<string> | null>(
    null,
  );
  if (screen === "manage" && ready && manageBase === null)
    setManageBase(attended);
  if (screen !== "manage" && manageBase !== null) setManageBase(null);
  const manageChanged = manageBase !== null && !sameSet(manageBase, attended);
  // ② 형식 고르기를 떠나면 처음 흐름 표시도 끝낸다.
  if (firstFlow && screen !== "make" && !screen.startsWith("make-"))
    setFirstFlow(false);
  const trail = screenTrail(screen);
  const hasRecords = ready && summary.attendedCount > 0;

  // 첫 방문(체크 0개)에 자동으로 열린 체크 창은 첫 체크 뒤에도 열어 둔다 —
  // 체크하는 순간 "체크 0개" 조건이 풀려 창이 닫히지 않게 선택을 고정한다.
  const toggleUnit = (id: string) => {
    if (pickerChoice === null) setPickerChoice(true);
    setUndo(null);
    toggle(id);
  };

  // 공유 링크(#code=… 또는 ?code=…)로 들어온 경우 — 코드를 읽어 관리 화면에서 받은
  // 기록 확인을 띄운다(해시 코드는 parseScreenHash가 이미 관리 화면으로 읽는다). 주소의
  // 코드는 확인을 끝낼 때 지운다. 받은 기록을 먼저 보여주려고 체크 창은 닫아 둔다.
  // 오늘 날짜가 정해진 뒤에 읽는다 — 그 전엔 빌드 뒤 지난 공연일이 목록에 없어
  // 그 날 체크가 빠진다.
  const readCodeRef = useRef<string | null>(null);
  useEffect(() => {
    if (!today) return;
    const searchCode = extractCode(window.location.search);
    const incomingCode = code ?? searchCode;
    if (!incomingCode || readCodeRef.current === incomingCode) return;
    readCodeRef.current = incomingCode;
    if (searchCode && !code) replace("manage");
    const ids = decodeAttendance(incomingCode, units);
    if (!ids) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 주소는 브라우저에서만 읽을 수 있다(정적 HTML과 첫 렌더를 맞추려 effect에서).
    setIncoming({ ids, source: "link" });
    setPickerChoice(false);
  }, [code, today, units, replace]);

  // 성불·성불 대기 곡 수는 아래 목록 카드 탭에 있어서 여기선 겹치지 않게
  // 참전 횟수와 성불률(전체 곡 중 들은 곡 비율)만. 라이브에서 안 부른 협업곡(collab
  // 표시)은 들은 곡 목록엔 들어가도 성불률엔 넣지 않는다 — 못 들은 곡에 없으니
  // 분자·분모 모두 빼야 사람마다 기준이 같다.
  const heardCount = summary.heard.filter((song) => !song.collab).length;
  const songTotal = heardCount + summary.unheard.length;
  const stats = [
    {
      label: text.stats.attended,
      value: text.stats.attendedValue(summary.attendedCount),
      highlight: false,
    },
    {
      label: text.stats.heardRate,
      value:
        songTotal > 0
          ? // 내림 — 다 듣기 전엔 100%로, 한 곡이라도 들었으면 0%로 보이지 않게.
            `${Math.max(
              heardCount > 0 ? 1 : 0,
              Math.floor((heardCount / songTotal) * 100),
            )}%`
          : "0%",
      highlight: true,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* 첫 화면 — 숫자 요약·메뉴·백업 안내를 카드 하나에. 기록이 없으면 카드 대신
          아래 빈 안내(공연 체크 버튼)만. */}
      {screen === "home" && (!ready || hasRecords) && (
        <section
          aria-label={text.stats.label}
          className={cn(
            "tablet:gap-5 tablet:p-5 flex flex-col gap-4 p-4",
            ZUTOPIA_SURFACE_CLASS,
          )}
        >
          <dl className="flex items-baseline gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-1.5">
                {/* 읽는 순서는 이름 → 숫자(dt 먼저), 보이는 순서는 숫자 → 이름 */}
                <dt className="order-last text-sm text-white/60">
                  {stat.label}
                </dt>
                <dd
                  className={cn(
                    "text-3xl font-bold tabular-nums",
                    stat.highlight ? "text-ztmy-magenta" : "text-white",
                  )}
                >
                  {ready ? stat.value : "–"}
                </dd>
              </div>
            ))}
          </dl>
          <div className="tablet:grid-cols-2 grid grid-cols-1 gap-3">
            <MenuButton
              title={text.screens.manage}
              note={text.home.manageNote}
              onClick={() => go("manage")}
            />
            <MenuButton
              title={text.screens.view}
              note={text.home.viewNote}
              disabled={!hasRecords}
              onClick={() => go("view")}
            />
          </div>
          {hasRecords && (
            <p className="text-sm text-white/60">
              {text.home.backupBefore}
              <button
                type="button"
                onClick={() => go("manage")}
                className={cn(
                  "rounded-control text-white/85 underline decoration-white/30 underline-offset-4 hover:text-white",
                  FOCUS_RING,
                )}
              >
                {text.home.backupLink}
              </button>
              {text.home.backupAfter}
            </p>
          )}
        </section>
      )}

      {/* 나머지 화면 — 경로 줄(앞 단계는 누르면 그 화면으로) + 이 화면의 주 동작 */}
      {trail.length > 0 && (
        <div className="tablet:flex-row tablet:items-center tablet:justify-between flex flex-col gap-3">
          <nav aria-label={text.trailLabel}>
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              {trail.map((step, index) =>
                index < trail.length - 1 ? (
                  <li key={step.screen} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => go(step.screen)}
                      className={cn(
                        "rounded-control text-sm text-white/75 underline decoration-white/0 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60",
                        FOCUS_RING,
                      )}
                    >
                      {text.screens[step.labelKey]}
                    </button>
                    <span aria-hidden className="text-sm text-white/40">
                      ›
                    </span>
                  </li>
                ) : (
                  <li key={step.screen} aria-current="page">
                    <h2 className="text-lg font-bold text-white">
                      {text.screens[step.labelKey]}
                    </h2>
                  </li>
                ),
              )}
            </ol>
          </nav>
          {screen === "view" && (
            // 주 동작(이미지 만들기) 옆에 관리로 가는 보조 동작 — 배경 없이 밑줄 글자만
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => go("manage")}
                className={cn(
                  "rounded-control flex-none px-1 py-2.5 text-base font-medium text-white/80 underline decoration-white/35 underline-offset-4 transition-colors hover:text-white hover:decoration-white",
                  FOCUS_RING,
                )}
              >
                {text.view.manage}
              </button>
              <button
                type="button"
                onClick={() => go("make")}
                className={cn(
                  SOFT_PRIMARY_BUTTON_CLASS,
                  "tablet:flex-none flex-auto px-5 py-2.5 text-base",
                )}
              >
                {text.view.makeImage}
              </button>
            </div>
          )}
          {screen === "manage" && (
            <button
              type="button"
              onClick={() => setPickerChoice(true)}
              className={cn(
                SOFT_PURPLE_BUTTON_CLASS,
                "tablet:w-auto w-full px-5 py-2.5 text-base",
              )}
            >
              {text.manage.check}
              {ready && (
                <span className="text-white/70 tabular-nums">
                  {summary.attendedCount}
                </span>
              )}
            </button>
          )}
        </div>
      )}

      {/* 알림 줄 — 앱 안 브라우저 경고 또는 불러오기 되돌리기(어느 화면에서나) */}
      {inApp ? (
        <p className="rounded-card bg-black/60 px-3 py-2.5 text-sm text-white/80">
          {text.notices.inApp(text.notices.inAppNames[inApp])}{" "}
          {openExternalUrl(
            inApp,
            typeof window === "undefined" ? "" : window.location.href,
          ) ? (
            <a
              href={openExternalUrl(inApp, window.location.href) ?? undefined}
              className="text-white underline decoration-white/40 underline-offset-4"
            >
              {text.notices.openDefault}
            </a>
          ) : (
            text.notices.openHint
          )}
        </p>
      ) : (
        undo && (
          <p
            role="status"
            className="rounded-card bg-black/60 px-3 py-2.5 text-sm text-white/80"
          >
            {undo.text}{" "}
            <button
              type="button"
              onClick={() => {
                replaceAll(undo.previous);
                setUndo(null);
              }}
              className={cn(
                "rounded-control text-white underline decoration-white/40 underline-offset-4",
                FOCUS_RING,
              )}
            >
              {text.notices.undo}
            </button>
          </p>
        )
      )}

      {screen === "manage" && (
        <ManageScreen
          units={units}
          attended={attended}
          ready={ready}
          checkedCount={summary.attendedCount}
          pending={incoming}
          changed={manageChanged}
          onReplace={replaceAll}
          onImported={(previous, text) => setUndo({ previous, text })}
          onPendingDone={finishIncoming}
          onRemake={() => go("make")}
        />
      )}

      {screen === "home" && ready && summary.attendedCount === 0 && (
        <AttendanceResult
          summary={summary}
          units={units}
          liveCounts={liveCounts}
          ready={ready}
          onOpenPicker={() => setPickerChoice(true)}
        />
      )}

      {screen === "view" && (
        <AttendanceResult
          summary={summary}
          units={units}
          liveCounts={liveCounts}
          ready={ready}
          onOpenPicker={() => setPickerChoice(true)}
        />
      )}

      {screen === "make" && ready && (
        <ImageChooser
          summary={summary}
          units={units}
          attended={attended}
          firstUnitIds={firstUnitIds}
          showSiteOption={firstFlow}
          onChoose={(format) =>
            go(format === "square" ? "make-square" : "make-receipt")
          }
          onViewSite={() => go("view")}
        />
      )}

      {(screen === "make-square" || screen === "make-receipt") && ready && (
        <ImageResultScreen
          // 형식이 바뀌면 새로 만든다
          key={screen}
          format={screen === "make-square" ? "square" : "receipt"}
          summary={summary}
          units={units}
          attended={attended}
          firstUnitIds={firstUnitIds}
        />
      )}

      <SidePanel
        open={pickerOpen}
        title={text.picker.title}
        subtitle={
          ready
            ? text.picker.subtitle(summary.attendedCount, summary.heard.length)
            : undefined
        }
        onClose={closePicker}
      >
        <AttendPicker
          units={units}
          attended={attended}
          ready={ready}
          onToggle={toggleUnit}
          onSetMany={setMany}
          onOpenImport={() => {
            setPickerChoice(false);
            go("manage");
          }}
          onDone={finishPicker}
        />
      </SidePanel>
    </div>
  );
}
