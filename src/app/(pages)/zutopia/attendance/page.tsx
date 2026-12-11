import {
  AttendancePage,
  attendanceMetadata,
} from "@/features/zutopia/attendance/AttendancePage";

export const metadata = attendanceMetadata("ko");

export default function ZutopiaAttendancePage() {
  return <AttendancePage lang="ko" />;
}
