import { describe, expect, test } from "vitest";
import { DICTIONARIES } from "./index";

/** 사전의 잎(문자열·함수)을 "a.b.c" 경로와 함께 펼친다. */
function leaves(value: unknown, path = ""): [string, unknown][] {
  return typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, child]) =>
        leaves(child, path ? `${path}.${key}` : key),
      )
    : [[path, value]];
}

/** 함수 값은 숫자 3을 넣어 본 결과로 본다(인자가 가장 많은 함수가 5개). */
const text = (value: unknown) =>
  typeof value === "function"
    ? String((value as (...args: unknown[]) => unknown)(3, 3, 3, 3, 3))
    : value;

describe("사전", () => {
  test("dictionaries-same-keys", () => {
    const koKeys = leaves(DICTIONARIES.ko).map(([key]) => key);
    expect(koKeys.length).toBeGreaterThan(0);
    for (const lang of ["ja", "en"] as const) {
      expect(leaves(DICTIONARIES[lang]).map(([key]) => key)).toEqual(koKeys);
      for (const [key, value] of leaves(DICTIONARIES[lang]))
        expect(text(value), `${lang}.${key}`).not.toBe("");
    }
  });
  test("ja-en-have-no-hangul", () => {
    for (const lang of ["ja", "en"] as const)
      for (const [key, value] of leaves(DICTIONARIES[lang]))
        expect(String(text(value)), `${lang}.${key}`).not.toMatch(/[가-힣]/);
  });
});
