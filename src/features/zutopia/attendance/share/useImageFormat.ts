"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  IMAGE_FORMAT_KEY,
  parseImageFormat,
  type ImageFormat,
} from "./image-format";

const listeners = new Set<() => void>();
let memory: ImageFormat | undefined;

function read(): ImageFormat {
  if (memory !== undefined) return memory;
  try {
    return parseImageFormat(window.localStorage.getItem(IMAGE_FORMAT_KEY));
  } catch {
    return "square";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 이미지 형식 — 마지막에 고른 것(처음엔 정사각형). useNickname과 같은 방식. */
export function useImageFormat(): [ImageFormat, (value: ImageFormat) => void] {
  const format = useSyncExternalStore<ImageFormat>(
    subscribe,
    read,
    () => "square",
  );
  const setFormat = useCallback((value: ImageFormat) => {
    try {
      window.localStorage.setItem(IMAGE_FORMAT_KEY, value);
      memory = undefined;
    } catch {
      memory = value;
    }
    for (const listener of listeners) listener();
  }, []);
  return [format, setFormat];
}
