import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * 하이드레이션이 끝났는지(브라우저에서 그리는 중인지). 빌드된 HTML과 첫
 * 하이드레이션 렌더에선 false, 그 뒤엔 true — localStorage 같은 브라우저 값을
 * 보여줄 자리를 그 전엔 비워(invisible) 두는 데 쓴다.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
