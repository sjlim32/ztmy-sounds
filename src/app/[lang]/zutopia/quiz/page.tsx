import type { Metadata } from "next";
import { QuizPage, quizMetadata } from "@/features/zutopia/quiz/QuizPage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/quiz">): Promise<Metadata> {
  return quizMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedZutopiaQuizPage({
  params,
}: PageProps<"/[lang]/zutopia/quiz">) {
  return <QuizPage lang={(await params).lang as PrefixedLang} />;
}
