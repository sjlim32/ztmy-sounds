import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { localizedHref, type Lang } from "@/i18n/locales";
import { pageAlternates } from "@/lib/seo";
import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { QuizSoonChip } from "@/features/zutopia/quiz/components/QuizSoonChip";
import { MockExamLinks } from "@/features/zutopia/quiz/components/MockExamLinks";
import { PracticeLevels } from "@/features/zutopia/quiz/components/PracticeLevels";
import { RealTestCard } from "@/features/zutopia/quiz/components/RealTestCard";
import { MOCK_EXAM_CREDIT_ID } from "@/features/zutopia/quiz/data";

/**
 * 퀴즈 허브 — 위에서부터 연습하기(난이도 4단계) / 실전 테스트 / 모의고사(갤러리
 * 구글폼 링크). 구역마다 제목 줄(SectionHeader) + 카드 한 장(안은 구분선 줄). 연습·실전은
 * 아직 문제가 없어 누를 수 없는 "준비 중" 상태 — 표시는 제목 줄 오른쪽에 한 번.
 */
/** 메타데이터 — 언어별 제목·설명과 언어판 주소. */
export function quizMetadata(lang: Lang): Metadata {
  const text = getDictionary(lang).pages.quiz;
  return {
    title: text.title,
    description: text.description,
    alternates: pageAlternates("/zutopia/quiz", lang),
  };
}

/** 본문 — 한국어·일본어·영어 page가 같이 쓴다. */
export function QuizPage({ lang }: { lang: Lang }) {
  const text = getDictionary(lang).quiz;
  return (
    <div className="flex flex-col gap-10">
      <h1 className="sr-only">{getDictionary(lang).pages.quiz.h1}</h1>

      <section aria-labelledby="quiz-practice" className="flex flex-col gap-3">
        <SectionHeader
          title={<h2 id="quiz-practice">{text.practice}</h2>}
          action={<QuizSoonChip lang={lang} />}
        />
        <PracticeLevels lang={lang} />
      </section>

      <section aria-labelledby="quiz-test" className="flex flex-col gap-3">
        <SectionHeader
          title={<h2 id="quiz-test">{text.test}</h2>}
          action={<QuizSoonChip lang={lang} />}
        />
        <RealTestCard lang={lang} />
      </section>

      <section aria-labelledby="quiz-mock" className="flex flex-col gap-3">
        <SectionHeader title={<h2 id="quiz-mock">{text.mock}</h2>} />
        <MockExamLinks lang={lang} />
        {/* 출제자·공개 글은 출처 페이지의 모의고사 항목에 */}
        <Link
          href={localizedHref(`/credits#${MOCK_EXAM_CREDIT_ID}`, lang)}
          className="drop-shadow-legible self-start text-sm text-white/60 underline underline-offset-2 transition-colors hover:text-white"
        >
          {text.source}
        </Link>
      </section>
    </div>
  );
}
