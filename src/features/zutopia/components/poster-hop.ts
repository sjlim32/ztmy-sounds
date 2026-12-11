import { stripLangPrefix } from "@/i18n/locales";

/**
 * 공연 목록 ↔ 공연 상세 이동인지 — 그 사이엔 포스터가 목록 칸에서 상세 자리로
 * 이어지며 커지는 효과(View Transition, LiveListView·DefaultLiveContent·
 * DefaultTourContent의 share="morph")가 있어, 내용을 다시 숨기면 포스터가 자리
 * 잡은 뒤 사라졌다 다시 나타난다. 상세 → 다른 상세는 해당 없음(페이드).
 * 일본어·영어 주소(/ja/zutopia/lives)도 같게 — 언어 접두어를 떼고 비교한다.
 */
export function isPosterHop(fromPath: string, toPath: string): boolean {
  const LIST = "/zutopia/lives";
  const from = stripLangPrefix(fromPath);
  const to = stripLangPrefix(toPath);
  return (
    (from === LIST && to.startsWith(`${LIST}/`)) ||
    (to === LIST && from.startsWith(`${LIST}/`))
  );
}
