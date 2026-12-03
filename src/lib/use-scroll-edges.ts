import { useEffect, useState, type RefObject } from "react";

export interface ScrollEdges {
  /** 왼쪽으로 더 넘길 내용이 있다(맨 왼쪽이 아니다). */
  left: boolean;
  /** 오른쪽으로 더 넘길 내용이 있다. */
  right: boolean;
}

const NO_EDGES: ScrollEdges = { left: false, right: false };

/**
 * 가로 스크롤 상자에서 양쪽에 가려진 내용이 있는지. 스크롤바를 숨긴 탭·칩
 * 줄에서 "옆에 더 있다"를 끝 흐림(edgeFadeMask)으로 알리는 데 쓴다. 스크롤할
 * 때와 상자 크기가 바뀔 때 다시 잰다(ResizeObserver는 observe 직후에도 한 번
 * 불려 첫 값을 채운다).
 */
export function useScrollEdges(
  ref: RefObject<HTMLElement | null>,
): ScrollEdges {
  const [edges, setEdges] = useState<ScrollEdges>(NO_EDGES);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const left = element.scrollLeft > 1;
      const right =
        element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setEdges((prev) =>
        prev.left === left && prev.right === right ? prev : { left, right },
      );
    };
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [ref]);

  return edges;
}

// 끝 흐림 폭.
const FADE = "2rem";

/** 가려진 쪽 끝만 흐리게 하는 mask-image 값(가려진 쪽이 없으면 undefined). */
export function edgeFadeMask({ left, right }: ScrollEdges): string | undefined {
  if (!left && !right) return undefined;
  const stops = [
    left ? `transparent, #000 ${FADE}` : "#000",
    right ? `#000 calc(100% - ${FADE}), transparent` : "#000",
  ];
  return `linear-gradient(to right, ${stops.join(", ")})`;
}
