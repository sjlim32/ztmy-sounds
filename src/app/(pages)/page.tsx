import { HomePage, homeMetadata } from "@/features/home/HomePage";

export const metadata = homeMetadata("ko");

export default function Home() {
  return <HomePage lang="ko" />;
}
