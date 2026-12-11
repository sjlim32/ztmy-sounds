"use client";

import { useSyncExternalStore } from "react";
import { detectInAppBrowser, type InAppBrowser } from "@/lib/in-app-browser";

const subscribeNever = () => () => {};
const clientValue = () => detectInAppBrowser(navigator.userAgent);

/** 앱 안 브라우저 종류(카카오톡 등) — 정적 HTML 단계에선 null. */
export function useInAppBrowser(): InAppBrowser | null {
  return useSyncExternalStore(subscribeNever, clientValue, () => null);
}
