import { StatsPage, statsMetadata } from "@/features/zutopia/stats/StatsPage";

export const metadata = statsMetadata("ko");

export default function ZutopiaStatsPage() {
  return <StatsPage lang="ko" />;
}
