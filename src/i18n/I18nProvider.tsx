"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Lang } from "./locales";
import { commonDict, type CommonDictionary } from "./dictionaries/common";

/** 언어별 묶음(예: statsDict) — dictionaries/<묶음>/index.ts */
type LangDict = Readonly<Record<Lang, unknown>>;
type Bundles = Readonly<Record<string, LangDict>>;

type Picked<B extends Bundles> = { [K in keyof B]: B[K][Lang] };

interface I18nValue<B extends Bundles> {
  lang: Lang;
  /** 사이트 공통 문구(common)와 넘긴 묶음들의 지금 언어 값 */
  t: { common: CommonDictionary } & Picked<B>;
}

const I18nContext = createContext<Lang>("ko");

/**
 * 페이지 언어 — 루트 레이아웃(SiteShell)이 넣는다. 사전엔 함수 값이 있어 props로 못 넘기니
 * 클라이언트가 언어별 사전을 직접 가진다. 사이트 공용 JS엔 공통 묶음(common)만 두고,
 * 통계·공연·곡 같은 큰 묶음은 쓰는 컴포넌트가 useI18n({ stats: statsDict })처럼 가져와
 * 그 페이지 JS에만 실리게 한다(전체 사전 getDictionary는 서버 전용).
 */
export function I18nProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  return <I18nContext value={lang}>{children}</I18nContext>;
}

const EMPTY: Bundles = {};

/** 언어·묶음 조합별로 만든 값 — 같은 조합이면 같은 객체를 돌려준다. */
const cache = new Map<string, { dicts: LangDict[]; value: unknown }>();

/**
 * 지금 언어와 문구. bundles는 모듈 상수(statsDict 등)만 넘긴다 — 같은 언어·같은 묶음이면
 * 같은 t를 돌려줘서 effect 의존성에 t를 넣어도 매 렌더 다시 돌지 않는다.
 */
export function useI18n<B extends Bundles = Record<never, LangDict>>(
  bundles?: B,
): I18nValue<B> {
  const lang = useContext(I18nContext);
  const source = bundles ?? EMPTY;
  const keys = Object.keys(source);
  const dicts = keys.map((key) => source[key]);
  const cacheKey = `${lang}|${keys.join(",")}`;
  const hit = cache.get(cacheKey);
  if (hit && hit.dicts.every((dict, i) => dict === dicts[i])) {
    return hit.value as I18nValue<B>;
  }
  const t: Record<string, unknown> = { common: commonDict[lang] };
  keys.forEach((key, i) => (t[key] = dicts[i][lang]));
  const value = { lang, t: t as I18nValue<B>["t"] };
  cache.set(cacheKey, { dicts, value });
  return value;
}
