import type { Metadata } from "next";
import { HomePage, homeMetadata } from "@/features/home/HomePage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  return homeMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedHome({ params }: PageProps<"/[lang]">) {
  return <HomePage lang={(await params).lang as PrefixedLang} />;
}
