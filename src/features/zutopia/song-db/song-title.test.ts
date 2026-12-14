import { describe, expect, test } from "vitest";
import {
  coverTitleSuffix,
  setlistTitles,
} from "@/features/zutopia/song-db/song-title";

describe("setlistTitles", () => {
  test("한국어 제목이 첫 줄, 원제 · 영어가 둘째 줄", () => {
    expect(
      setlistTitles({ title: "残機", titleKo: "잔기", titleEn: "Time Left" }),
    ).toEqual({ primary: "잔기", secondary: "残機 · Time Left" });
  });

  test("영어가 비었거나 겹치면 빼고, 한국어가 원제와 같으면 원제 한 번만", () => {
    expect(
      setlistTitles({ title: "サターン", titleKo: "새턴", titleEn: "" }),
    ).toEqual({ primary: "새턴", secondary: "サターン" });
    expect(
      setlistTitles({ title: "Ham", titleKo: "Ham", titleEn: "Ham" }),
    ).toEqual({ primary: "Ham", secondary: null });
    expect(
      setlistTitles({ title: "JK BOMBER", titleKo: "", titleEn: "JK BOMBER" }),
    ).toEqual({ primary: "JK BOMBER", secondary: null });
  });
});

describe("setlistTitles 다른 언어", () => {
  const byoushin = {
    title: "秒針を噛む",
    titleKo: "초침을 깨물다",
    titleEn: "Byoushinwo Kamu",
  };
  test("setlist-titles-ja", () => {
    expect(setlistTitles(byoushin, "ja")).toEqual({
      primary: "秒針を噛む",
      secondary: "Byoushinwo Kamu",
    });
  });
  test("setlist-titles-en", () => {
    expect(setlistTitles(byoushin, "en")).toEqual({
      primary: "Byoushinwo Kamu",
      secondary: "秒針を噛む",
    });
    expect(
      setlistTitles(
        { title: "JK BOMBER", titleKo: "", titleEn: "JK BOMBER" },
        "en",
      ),
    ).toEqual({ primary: "JK BOMBER", secondary: null });
    expect(
      setlistTitles({ title: "猫リセット", titleKo: "", titleEn: "" }, "en"),
    ).toEqual({ primary: "猫リセット", secondary: null });
  });
});

describe("coverTitleSuffix", () => {
  const kuroneko = {
    title: "黒猫のタンゴ",
    titleKo: "검은 고양이의 탱고",
    titleEn: "",
  };
  const yushinron = {
    title: "有心論",
    titleKo: "유심론",
    titleEn: "Yushinron",
  };

  test("한국어 화면은 첫 줄(한글 제목) 옆에 원제", () => {
    expect(coverTitleSuffix(kuroneko, "ko")).toBe("黒猫のタンゴ");
    expect(coverTitleSuffix(yushinron, "ko")).toBe("有心論");
  });

  test("첫 줄이 이미 원제면 겹쳐 붙이지 않는다", () => {
    expect(coverTitleSuffix(kuroneko, "ja")).toBeNull();
    expect(coverTitleSuffix(kuroneko, "en")).toBeNull();
    expect(coverTitleSuffix(yushinron, "ja")).toBeNull();
    expect(
      coverTitleSuffix({ ...kuroneko, titleKo: "黒猫のタンゴ" }, "ko"),
    ).toBeNull();
  });

  test("영어 화면에서 영어 제목이 첫 줄이면 원제를 붙인다", () => {
    expect(coverTitleSuffix(yushinron, "en")).toBe("有心論");
  });
});
