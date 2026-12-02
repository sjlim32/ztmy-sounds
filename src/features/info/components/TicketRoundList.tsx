import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ACTION_BUTTON_CLASS,
  FOCUS_RING,
  LINK_BUTTON_CLASS,
} from "@/components/button-styles";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { ExternalLinkIcon } from "@/components/icons/ExternalLinkIcon";
import {
  TICKET_PRESALE_SCHEDULE,
  getDaysRemaining,
  getTicketRoundState,
  type TicketRoundState,
} from "@/features/info/data/ticket-schedule";

const STATE_LABEL: Record<TicketRoundState, string> = {
  upcoming: "접수 예정",
  applying: "접수 중",
  drawing: "추첨 대기",
  payment: "당락·입금 중",
  ended: "마감",
};

/**
 * 홈 공연 안내 패널용 티켓 접수 일정 — /info의 TicketSchedule을 좁은 자리에
 * 맞게 줄인 목록. 패널 자체가 카드라 회차마다 카드를 두지 않고 구분선 줄로
 * 나눈다. 끝난 회차는 숨기고 맨 아래 "마감된 회차 N건"으로 /info 티켓 탭에
 * 보낸다. 접수 중(분홍)·당락·입금 중(노랑)은 상태 태그에 마감 D-day를 붙이고,
 * 신청 / 당락 확인·지불 링크를 보여준다.
 */
export function TicketRoundList({ nowMs }: { nowMs: number }) {
  const rounds = TICKET_PRESALE_SCHEDULE.map((round) => ({
    round,
    state: getTicketRoundState(round, nowMs),
  }));
  const activeRounds = rounds.filter(({ state }) => state !== "ended");
  const endedCount = rounds.length - activeRounds.length;

  return (
    <div className="flex flex-col">
      {activeRounds.length > 0 && (
        <ol className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {activeRounds.map(({ round, state }) => {
            const isApplying = state === "applying";
            const isPayment = state === "payment";
            const deadline = isApplying
              ? round.applyEnd
              : isPayment
                ? round.paymentEnd
                : null;
            const daysLeft =
              deadline === null ? null : getDaysRemaining(deadline, nowMs);

            return (
              <li key={round.id} className="flex flex-col gap-1 px-1 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold break-keep text-white">
                    {round.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-tag shrink-0 px-2 py-0.5 text-sm font-bold",
                      isApplying && "bg-ztmy-pink text-white",
                      isPayment && "bg-ztmy-sun text-black",
                      !isApplying &&
                        !isPayment &&
                        "border border-white/15 text-white/70",
                    )}
                  >
                    {STATE_LABEL[state]}
                    {daysLeft !== null &&
                      ` · ${daysLeft === 0 ? "오늘 마감" : `D-${daysLeft}`}`}
                  </span>
                </div>
                <p className="font-mono text-sm text-white/80">
                  <span className="font-sans text-white/50">접수 </span>
                  {round.applyLabel}
                </p>
                <p className="font-mono text-sm text-white/80">
                  <span className="font-sans text-white/50">당락·입금 </span>
                  {round.paymentLabel}
                </p>
                {/* 신청 링크는 /info처럼 첫 링크만 분홍 면, 나머지는 테두리 버튼.
                    당락 확인·지불(입금 기간) 링크는 모두 테두리 링크 버튼. */}
                {(isApplying || isPayment) && round.links && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {round.links.map((link, index) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          isApplying && index === 0
                            ? ACTION_BUTTON_CLASS
                            : cn(LINK_BUTTON_CLASS, "py-0"),
                          "h-8 px-3 text-sm",
                        )}
                      >
                        {link.name}
                        <ExternalLinkIcon className="h-3 w-3 opacity-80" />
                      </a>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {endedCount > 0 && (
        <Link
          href="/info#ticket"
          className={cn(
            "rounded-control flex items-center justify-between gap-2 px-1 py-2 text-sm text-white/60 transition-colors hover:text-white",
            FOCUS_RING,
          )}
        >
          마감된 회차 {endedCount}건 · 티켓 정보에서 보기
          <ChevronLeftIcon className="h-3.5 w-3.5 shrink-0 rotate-180 opacity-60" />
        </Link>
      )}
    </div>
  );
}
