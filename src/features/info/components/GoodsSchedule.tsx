"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { SiteLink } from "@/components/SiteLink";
import { SectionHeader } from "@/components/SectionHeader";
import { getDaysRemaining } from "@/features/info/data/ticket-schedule";
import {
  GOODS_SALE_SCHEDULE,
  getGoodsRoundState,
  type GoodsRoundState,
} from "@/features/info/data/goods";

const REFRESH_INTERVAL_MS = 30_000;

const STATE_TAG: Record<GoodsRoundState, { label: string; className: string }> =
  {
    open: { label: "판매 중", className: "bg-ztmy-pink font-bold text-black" },
    rolling: {
      label: "순차 공지",
      className: "border border-ztmy-sky/40 bg-ztmy-sky/10 text-ztmy-sky",
    },
    upcoming: {
      label: "예정",
      className: "border border-white/15 bg-white/5 text-white/60",
    },
    ended: { label: "종료", className: "bg-white/5 text-white/45" },
  };

/**
 * 굿즈 판매 일정 — 회차마다 카드 대신 구분선 줄(TicketRoundList와 같은 모양).
 * 지금 판매 중인 회차는 분홍 태그·마감 D-Day·주문 버튼, 끝난 회차는 흐리게.
 * 상태는 브라우저 현지 시각으로 계산하므로 하이드레이션 뒤에 붙는다.
 */
export function GoodsSchedule() {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 현지 시각 기반 초기 상태 보정 (docs/CONVENTIONS.md)
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={<h3>판매 일정</h3>} meta="일본 시각" />

      <div className="tablet:p-4 rounded-card border border-white/10 bg-black/35 p-3.5 backdrop-blur-xs">
        <ol className="flex flex-col divide-y divide-white/10">
          {GOODS_SALE_SCHEDULE.map((round) => {
            const state = nowMs ? getGoodsRoundState(round, nowMs) : null;
            const isOpen = state === "open";
            const daysLeft =
              isOpen && round.end && nowMs
                ? getDaysRemaining(round.end, nowMs)
                : null;

            return (
              <li
                key={round.id}
                className={cn(
                  "flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0",
                  state === "ended" && "opacity-55",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "font-bold break-keep text-white",
                        isOpen ? "tablet:text-lg text-base" : "text-base",
                      )}
                    >
                      {round.name}
                    </span>
                    {state && (
                      <span
                        className={cn(
                          "rounded-tag px-2 py-0.5 text-sm",
                          STATE_TAG[state].className,
                        )}
                      >
                        {STATE_TAG[state].label}
                      </span>
                    )}
                  </div>
                  {daysLeft !== null && round.end && (
                    <span className="border-ztmy-pink/30 bg-ztmy-pink/10 text-ztmy-pink rounded-tag border px-2 py-0.5 font-mono text-sm font-semibold">
                      {daysLeft === 0 ? "오늘 마감" : `D-${daysLeft} 마감`}
                    </span>
                  )}
                </div>

                <p className="text-sm text-white/60">{round.channel}</p>

                <dl className="flex flex-col gap-1 text-sm">
                  <div className="tablet:flex-row tablet:gap-2 flex flex-col">
                    <dt className="tablet:min-w-16 shrink-0 text-white/50">
                      기간
                    </dt>
                    <dd
                      className={cn(
                        "font-mono",
                        isOpen ? "text-ztmy-pink font-bold" : "text-white/90",
                      )}
                    >
                      {round.periodLabel}
                    </dd>
                  </div>
                  {round.delivery && (
                    <div className="tablet:flex-row tablet:gap-2 flex flex-col">
                      <dt className="tablet:min-w-16 shrink-0 text-white/50">
                        도착
                      </dt>
                      <dd className="text-white/85">{round.delivery}</dd>
                    </div>
                  )}
                </dl>

                <ul className="flex flex-col gap-0.5 text-sm text-white/70">
                  {round.notes.map((note) => (
                    <li key={note} className="flex gap-1">
                      <span className="text-white/35">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>

                {isOpen && round.link && (
                  <div className="pt-1">
                    <SiteLink
                      href={round.link.href}
                      className="bg-ztmy-pink hover:bg-ztmy-pink/90 rounded-control inline-flex px-3.5 py-1.5 text-sm font-bold text-black transition-colors"
                    >
                      {round.link.name}
                    </SiteLink>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
