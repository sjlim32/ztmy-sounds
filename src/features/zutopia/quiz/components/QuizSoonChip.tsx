import { getDictionary } from "@/i18n/dictionaries";
import type { Lang } from "@/i18n/locales";

/** 아직 열리지 않은 퀴즈 버튼의 "준비 중" 표시 — 허브 카드(ZutopiaHubCard)와 같은 모양. */
export function QuizSoonChip({ lang }: { lang: Lang }) {
  return (
    <span className="rounded-tag border border-white/20 bg-black/50 px-1.5 py-0.5 text-sm leading-none font-semibold text-white/70">
      {getDictionary(lang).quiz.soon}
    </span>
  );
}
