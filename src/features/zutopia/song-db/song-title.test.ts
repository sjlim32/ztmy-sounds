import { describe, expect, test } from "vitest";
import { setlistTitles } from "@/features/zutopia/song-db/song-title";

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
