import type { Metadata } from "next";
import {
  AttendancePage,
  attendanceMetadata,
} from "@/features/zutopia/attendance/AttendancePage";
import type { PrefixedLang } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/zutopia/attendance">): Promise<Metadata> {
  return attendanceMetadata((await params).lang as PrefixedLang);
}

export default async function LocalizedAttendancePage({
  params,
}: PageProps<"/[lang]/zutopia/attendance">) {
  return <AttendancePage lang={(await params).lang as PrefixedLang} />;
}
