"use client";

import { useId } from "react";
import type { Remaining } from "@/features/home/lib/countdown";
import { EMPTY_AT_DAYS } from "@/features/home/lib/event-countdown";
import type { Event } from "@/data/event";
import { cn } from "@/lib/utils";
import { MoonPhase } from "@/features/home/components/MoonPhase";
import { useI18n } from "@/i18n/I18nProvider";
import { homeDict } from "@/i18n/dictionaries/home";

interface CountdownProps {
  remaining: Remaining | null;
  isEventDay: boolean;
  daysUntilEvent: number;
  isDone: boolean;
  accent: Event["accent"];
}

/**
 * remaining 등을 event가 아니라 미리 계산된 값으로 직접 받습니다 — 홈 화면에
 * 모바일/데스크톱용으로 이 컴포넌트가 동시에 두 번 마운트되어서, 부모
 * (HomeScreen)가 1초 타이머 하나로 계산해 내려줍니다. accent에 따라 남은
 * 기간을 물풍선(내한)/달의 위상(원정)으로 다르게 시각화합니다. 모든 공연이
 * 끝나면 마지막 공연일로부터 지난 시간을 셉니다.
 */
export function Countdown({
  remaining,
  isEventDay,
  daysUntilEvent,
  isDone,
  accent,
}: CountdownProps) {
  const { t } = useI18n({ home: homeDict });
  const text = t.home.countdown;
  // 남은 시간은 마운트 후 첫 계산 때 정해진다. 그 전에도 같은 크기의 빈 상자를
  // 둬서, 카운트다운이 뒤늦게 나타나며 주변을 밀어내지 않게 한다.
  if (!remaining) {
    return (
      <div
        aria-hidden
        className={cn(
          "invisible flex w-full py-1",
          "tablet:p-4 tablet:xlow:py-2",
        )}
      >
        <div
          className={cn(
            "h-16 w-16",
            "tablet:h-24 tablet:w-24 tablet:xlow:h-20 tablet:xlow:w-20",
          )}
        />
      </div>
    );
  }

  return (
    <div
      data-role="countdown"
      className={cn(
        // 면(배경·테두리)은 감싸는 NextEventCard가 맡는다 — 티켓과 한 장으로 붙는다.
        "flex w-full items-center justify-center gap-3 py-1",
        "tablet:gap-4 tablet:p-4",
        // 낮은 화면(700px 이하)에선 홈 왼쪽 열이 넘치지 않게 위아래를 줄인다.
        "tablet:xlow:py-2",
      )}
    >
      {/* accent는 따로 띠를 얹지 않고, 이미 그 자체로 색이 다른 물풍선/달
      아이콘이 전달합니다. */}
      {accent === "away" ? (
        <MoonPhase
          remaining={remaining}
          isEventDay={isEventDay}
          daysUntilEvent={daysUntilEvent}
          isDone={isDone}
        />
      ) : (
        <WaterBalloon
          remaining={remaining}
          isEventDay={isEventDay}
          daysUntilEvent={daysUntilEvent}
          isDone={isDone}
        />
      )}

      <div className="tablet:space-y-1 drop-shadow-legible space-y-0.5">
        {isDone ? (
          // 모든 공연이 끝나면 마지막 공연일로부터 지난 시간을 센다.
          <>
            <p className={EYEBROW_CLASS}>{text.sinceLast[accent]}</p>
            <Clock remaining={remaining} muted />
            <p className="tablet:text-sm text-xs text-white/70">
              {text.waitNext[accent]}
            </p>
          </>
        ) : remaining.isPast ? (
          <p className="tablet:text-sm text-xs font-medium text-white">
            {text.started}
          </p>
        ) : (
          <>
            <p className={EYEBROW_CLASS}>{text.until}</p>
            <Clock remaining={remaining} />
            {/* 남은 시간을 날 없이 시:분:초로 환산해 작게(1059:12:30). 하루
            미만이면 위 03:12:30과 같아서 뺀다. 글자 세 줄이 왼쪽 원 높이 안에
            들어가 카운트다운 높이는 그대로다. */}
            {remaining.days > 0 && (
              <p
                className={cn(
                  "font-mono text-xs text-white/45 tabular-nums",
                  "tablet:text-center",
                )}
              >
                {remaining.days * 24 + remaining.hours}:{pad(remaining.minutes)}
                :{pad(remaining.seconds)}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const EYEBROW_CLASS =
  "font-mono text-xs tracking-[0.3em] text-white/55 uppercase";

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * "44일 03:12:30" — 남은(또는 지난) 시간. 날은 따로, 시:분:초는 시계처럼
 * 붙여 쓴다(예전엔 날을 시간으로 바꿔 "1065시"처럼 보여 읽기 어려웠다).
 * 날이 0이면 "03:12:30"만.
 */
function Clock({
  remaining,
  muted = false,
}: {
  remaining: Remaining;
  muted?: boolean;
}) {
  const { t } = useI18n({ home: homeDict });
  return (
    <p
      className={cn(
        "flex items-baseline gap-2 font-mono text-base font-bold tabular-nums",
        "tablet:gap-3 tablet:text-2xl",
        muted ? "text-white/60" : "text-white",
      )}
    >
      {remaining.days > 0 && (
        <span className="tablet:gap-1 inline-flex items-baseline gap-0.5">
          <span>{remaining.days}</span>
          <span className="font-sans text-xs font-normal text-white/55">
            {t.home.countdown.days}
          </span>
        </span>
      )}
      <span>
        {pad(remaining.hours)}:{pad(remaining.minutes)}:{pad(remaining.seconds)}
      </span>
    </p>
  );
}

/*====================== 남은 기간 물풍선 (내한) ======================*/

function WaterBalloon({
  remaining,
  isEventDay,
  daysUntilEvent,
  isDone,
}: {
  remaining: Remaining;
  isEventDay: boolean;
  daysUntilEvent: number;
  isDone: boolean;
}) {
  // 공연 시작 2시간 후까지는 "당일"(TODAY) 취급, 그 이후엔 "종료".
  const isToday = !isDone && (isEventDay || remaining.isPast);

  const totalSeconds =
    remaining.days * 86400 +
    remaining.hours * 3600 +
    remaining.minutes * 60 +
    remaining.seconds;
  const fillFraction = isDone
    ? 0
    : isToday
      ? 1
      : 1 - Math.min(totalSeconds / (EMPTY_AT_DAYS * 86400), 1);

  const waterY = 92 - fillFraction * 84;

  // Countdown이 모바일/데스크톱 레이아웃용으로 동시에 두 번 렌더링되기 때문에 인스턴스마다 고유한 id를 만들어 사용합니다.
  const uid = useId();
  const balloonClipId = `balloon-clip-${uid}`;
  const waterGradientId = `water-gradient-${uid}`;
  const fireGradientId = `fire-gradient-${uid}`;

  return (
    <div className="tablet:h-24 tablet:w-24 tablet:xlow:h-20 tablet:xlow:w-20 drop-shadow-legible relative h-16 w-16 shrink-0 overflow-visible">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <clipPath id={balloonClipId}>
            <circle cx="50" cy="50" r="42" />
          </clipPath>
          {/* 원(y=8~92) 고정 좌표 기준 그라데이션 */}
          <linearGradient
            id={waterGradientId}
            gradientUnits="userSpaceOnUse"
            x1="50"
            y1="8"
            x2="50"
            y2="92"
          >
            <stop offset="0%" stopColor="var(--ztmy-magenta)" />
            <stop offset="100%" stopColor="var(--ztmy-purple)" />
          </linearGradient>
          {isToday && (
            <linearGradient
              id={fireGradientId}
              gradientUnits="userSpaceOnUse"
              x1="50"
              y1="8"
              x2="50"
              y2="92"
            >
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          )}
        </defs>

        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-white/10"
        />

        <g clipPath={`url(#${balloonClipId})`}>
          <WaveFill waterY={waterY} gradientId={waterGradientId} />
        </g>

        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={isToday ? `url(#${fireGradientId})` : "currentColor"}
          strokeWidth={isToday ? "3" : "2"}
          strokeDasharray={isDone ? "4 3" : undefined}
          className={
            isToday
              ? "animate-[fire-glow_1.4s_ease-in-out_infinite]"
              : "text-white/20"
          }
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {isDone ? (
          <span className="tablet:text-2xl drop-shadow-legible-sm font-mono text-base font-bold text-white/60">
            -
          </span>
        ) : isToday ? (
          <span className="tablet:text-xl drop-shadow-legible-sm font-mono text-xs font-bold text-white">
            D-DAY
          </span>
        ) : (
          <span className="tablet:text-xl drop-shadow-legible-sm font-mono text-xs font-bold text-white">
            D-{daysUntilEvent}
          </span>
        )}
      </div>
    </div>
  );
}

// 물결 웨이브 도형: -25~125 구간(6주기)을 그려서, x축으로 -25px만큼
// 애니메이션시켜도(한 주기) 빈틈 없이 이어지도록 여유를 둡니다. 아래쪽 사각형은
// 수위가 원 상단 가까이(가득 찬 상태) 있어도 원 하단까지 항상 덮도록 충분히 깊게.
const WAVE_PATH =
  "M -25 0 Q -18.75 -3 -12.5 0 Q -6.25 3 0 0 Q 6.25 -3 12.5 0 Q 18.75 3 25 0 " +
  "Q 31.25 -3 37.5 0 Q 43.75 3 50 0 Q 56.25 -3 62.5 0 Q 68.75 3 75 0 " +
  "Q 81.25 -3 87.5 0 Q 93.75 3 100 0 Q 106.25 -3 112.5 0 Q 118.75 3 125 0 " +
  "L 125 200 L -25 200 Z";

function WaveFill({
  waterY,
  gradientId,
}: {
  waterY: number;
  gradientId: string;
}) {
  return (
    <>
      {/* 뒤쪽 웨이브: 살짝 투명하고 느리게, 앞쪽과 다른 위상으로 깊이감 */}
      <g style={{ transform: `translateY(${waterY - 1.5}px)` }}>
        <path
          d={WAVE_PATH}
          fill={`url(#${gradientId})`}
          fillOpacity={0.5}
          className="animate-[wave-flow_5s_linear_infinite_reverse]"
        />
      </g>
      {/* 앞쪽 웨이브 */}
      <g style={{ transform: `translateY(${waterY}px)` }}>
        <path
          d={WAVE_PATH}
          fill={`url(#${gradientId})`}
          className="animate-[wave-flow_3s_linear_infinite]"
        />
      </g>
    </>
  );
}
