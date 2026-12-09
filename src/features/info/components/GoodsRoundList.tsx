import Link from "next/link";
import { cn } from "@/lib/utils";
import { ACTION_BUTTON_CLASS, FOCUS_RING } from "@/components/button-styles";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { ExternalLinkIcon } from "@/components/icons/ExternalLinkIcon";
import { getDaysRemaining } from "@/features/info/data/ticket-schedule";
import {
  GOODS_SALE_SCHEDULE,
  getGoodsRoundState,
  type GoodsRoundState,
} from "@/features/info/data/goods";

const STATE_LABEL: Record<GoodsRoundState, string> = {
  upcoming: "예정",
  open: "판매 중",
  rolling: "순차 공지",
  ended: "종료",
};

/**
 * 홈 공연 안내 패널용 굿즈 판매 일정 — /info 굿즈 탭의 GoodsSchedule을 좁은 자리에
 * 맞게 줄인 목록(TicketRoundList와 같은 모양). 끝난 회차는 숨기고 맨 아래 "끝난
 * 판매 N건"으로 /info#goods에 보낸다. 판매 중 회차는 분홍 태그(끝이 있으면 마감
 * D-day)와 주문 링크.
 */
export function GoodsRoundList({ nowMs }: { nowMs: number }) {
  const rounds = GOODS_SALE_SCHEDULE.map((round) => ({
    round,
    state: getGoodsRoundState(round, nowMs),
  }));
  const activeRounds = rounds.filter(({ state }) => state !== "ended");
  const endedCount = rounds.length - activeRounds.length;

  return (
    <div className="flex flex-col">
      {activeRounds.length > 0 && (
        <ol className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {activeRounds.map(({ round, state }) => {
            const isOpen = state === "open";
            const daysLeft =
              isOpen && round.end ? getDaysRemaining(round.end, nowMs) : null;

            return (
              <li key={round.id} className="flex flex-col gap-1 px-1 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold break-keep text-white">
                    {round.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-tag shrink-0 px-2 py-0.5 text-sm font-bold",
                      isOpen
                        ? "bg-ztmy-pink text-white"
                        : "border border-white/15 text-white/70",
                    )}
                  >
                    {STATE_LABEL[state]}
                    {daysLeft !== null &&
                      ` · ${daysLeft === 0 ? "오늘 마감" : `D-${daysLeft}`}`}
                  </span>
                </div>
                <p className="font-mono text-sm text-white/80">
                  {round.periodLabel}
                </p>
                {isOpen && round.link && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <a
                      href={round.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(ACTION_BUTTON_CLASS, "h-8 px-3 text-sm")}
                    >
                      {round.link.name}
                      <ExternalLinkIcon className="h-3 w-3 opacity-80" />
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <Link
        href="/info#goods"
        className={cn(
          "rounded-control flex items-center justify-between gap-2 px-1 py-2 text-sm text-white/60 transition-colors hover:text-white",
          FOCUS_RING,
        )}
      >
        {endedCount > 0
          ? `끝난 판매 ${endedCount}건 · 굿즈 정보에서 보기`
          : "굿즈 목록·유의사항 보기"}
        <ChevronLeftIcon className="h-3.5 w-3.5 shrink-0 rotate-180 opacity-60" />
      </Link>
    </div>
  );
}
