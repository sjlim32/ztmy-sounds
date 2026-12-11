import {
  TimelinePage,
  timelineMetadata,
} from "@/features/zutopia/timeline/TimelinePage";

export const metadata = timelineMetadata("ko");

export default function ZutopiaTimelinePage() {
  return <TimelinePage lang="ko" />;
}
